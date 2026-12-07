import { describe, expect, it } from 'vitest';
import { computeStpElection, type StpSwitchConfig } from './stpElection';

describe('STP / RSTP Root Bridge & Port Role Election', () => {
  const baseSwitches: [StpSwitchConfig, StpSwitchConfig, StpSwitchConfig] = [
    { id: 'SW1', priority: 32768, mac: '00:00:00:00:00:01' },
    { id: 'SW2', priority: 32768, mac: '00:00:00:00:00:02' },
    { id: 'SW3', priority: 32768, mac: '00:00:00:00:00:03' },
  ];

  it('elects lowest MAC as Root Bridge when priorities tie, and blocks SW3 on SW2-SW3 link', () => {
    const res = computeStpElection(baseSwitches, {
      sw1Sw2: 4,
      sw1Sw3: 4,
      sw2Sw3: 4,
    });

    expect(res.rootBridgeId).toBe('SW1');
    expect(res.portRoles.sw1ToSw2).toBe('DP');
    expect(res.portRoles.sw1ToSw3).toBe('DP');
    expect(res.portRoles.sw2ToSw1).toBe('RP');
    expect(res.portRoles.sw3ToSw1).toBe('RP');
    expect(res.portRoles.sw2ToSw3).toBe('DP');
    expect(res.portRoles.sw3ToSw2).toBe('ALT');
  });

  it('elects switch with lowest Bridge Priority as Root Bridge', () => {
    const switches: [StpSwitchConfig, StpSwitchConfig, StpSwitchConfig] = [
      { id: 'SW1', priority: 32768, mac: '00:00:00:00:00:01' },
      { id: 'SW2', priority: 32768, mac: '00:00:00:00:00:02' },
      { id: 'SW3', priority: 24576, mac: '00:00:00:00:00:03' },
    ];
    const res = computeStpElection(switches, { sw1Sw2: 4, sw1Sw3: 4, sw2Sw3: 4 });
    expect(res.rootBridgeId).toBe('SW3');
    expect(res.portRoles.sw3ToSw1).toBe('DP');
    expect(res.portRoles.sw3ToSw2).toBe('DP');
    expect(res.portRoles.sw1ToSw2).toBe('DP');
    expect(res.portRoles.sw2ToSw1).toBe('ALT');
  });

  it('uses indirect path as Root Port when direct link cost is higher', () => {
    const res = computeStpElection(baseSwitches, {
      sw1Sw2: 4,
      sw1Sw3: 19,
      sw2Sw3: 4,
    });

    expect(res.rootBridgeId).toBe('SW1');
    expect(res.rootPathCost.SW3).toBe(8);
    expect(res.portRoles.sw3ToSw2).toBe('RP');
    expect(res.portRoles.sw3ToSw1).toBe('ALT');
  });
});
