import { describe, expect, it } from 'vitest';
import { electOspfDrBdr } from './ospfDrElection';

describe('OSPF DR / BDR Election', () => {
  it('elects highest Router ID as DR when priorities are equal', () => {
    const res = electOspfDrBdr([
      { name: 'R1', routerId: '1.1.1.1', priority: 1 },
      { name: 'R2', routerId: '2.2.2.2', priority: 1 },
      { name: 'R3', routerId: '3.3.3.3', priority: 1 },
      { name: 'R4', routerId: '4.4.4.4', priority: 1 },
    ]);

    expect(res.find((r) => r.name === 'R4')?.role).toBe('DR');
    expect(res.find((r) => r.name === 'R3')?.role).toBe('BDR');
    expect(res.find((r) => r.name === 'R2')?.role).toBe('DROTHER');
    expect(res.find((r) => r.name === 'R1')?.role).toBe('DROTHER');
  });

  it('excludes routers with priority 0 from DR/BDR election', () => {
    const res = electOspfDrBdr([
      { name: 'R1', routerId: '1.1.1.1', priority: 10 },
      { name: 'R2', routerId: '2.2.2.2', priority: 0 },
      { name: 'R3', routerId: '9.9.9.9', priority: 0 },
    ]);

    expect(res.find((r) => r.name === 'R1')?.role).toBe('DR');
    expect(res.find((r) => r.name === 'R2')?.role).toBe('DROTHER');
    expect(res.find((r) => r.name === 'R3')?.role).toBe('DROTHER');
  });
});
