import { useState } from 'react';
import './RestJsonExplorer.css';

interface RestExample {
  verb: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  crud: string;
  endpoint: string;
  statusCode: string;
  summaryAr: string;
  jsonPayload: string;
}

const REST_EXAMPLES: readonly RestExample[] = [
  {
    verb: 'GET',
    crud: 'Read (قراءة)',
    endpoint: '/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet1',
    statusCode: '200 OK',
    summaryAr: 'يسترجع حالة وإعدادات الواجهة من الجهاز أو وحدة التحكم دون تعديل أي شيء (Idempotent & Safe).',
    jsonPayload: `{
  "ietf-interfaces:interface": {
    "name": "GigabitEthernet1",
    "enabled": true,
    "mtu": 1500,
    "ipv4": {
      "address": [
        { "ip": "192.168.10.1", "netmask": "255.255.255.0" }
      ]
    }
  }
}`,
  },
  {
    verb: 'POST',
    crud: 'Create (إنشاء)',
    endpoint: '/restconf/data/ietf-interfaces:interfaces',
    statusCode: '201 Created',
    summaryAr: 'يُنشئ مورداً جديداً (مثل واجهة Loopback جديدة أو VLAN جديدة) داخل النظام.',
    jsonPayload: `{
  "ietf-interfaces:interface": {
    "name": "Loopback10",
    "description": "OSPF Router-ID",
    "enabled": true
  }
}`,
  },
  {
    verb: 'PUT',
    crud: 'Update / Replace (استبدال كامل)',
    endpoint: '/restconf/data/ietf-interfaces:interfaces/interface=Loopback10',
    statusCode: '200 OK / 204 No Content',
    summaryAr: 'يستبدل المورد بالكامل بالبيانات المرسلة في جسم الطلب (أو يُنشئه إذا لم يكن موجوداً).',
    jsonPayload: `{
  "ietf-interfaces:interface": {
    "name": "Loopback10",
    "description": "Updated Loopback",
    "enabled": true
  }
}`,
  },
  {
    verb: 'PATCH',
    crud: 'Partial Update (تحديث جزئي)',
    endpoint: '/restconf/data/ietf-interfaces:interfaces/interface=Loopback10',
    statusCode: '200 OK / 204 No Content',
    summaryAr: 'يُعدّل حقلاً واحداً أو أكثر فقط (مثل تعطيل الواجهة) دون الحاجة لإرسال كامل الكائن.',
    jsonPayload: `{
  "ietf-interfaces:interface": {
    "enabled": false
  }
}`,
  },
  {
    verb: 'DELETE',
    crud: 'Delete (حذف)',
    endpoint: '/restconf/data/ietf-interfaces:interfaces/interface=Loopback10',
    statusCode: '204 No Content',
    summaryAr: 'يحذف المورد المحدد من إعدادات الجهاز أو وحدة التحكم.',
    jsonPayload: `// No request body required`,
  },
];

export function RestJsonExplorer() {
  const [selectedVerb, setSelectedVerb] = useState<RestExample['verb']>('GET');
  const active = REST_EXAMPLES.find((e) => e.verb === selectedVerb) ?? REST_EXAMPLES[0];

  return (
    <section className="ccna-rest-viz" aria-label="مستكشف REST API و JSON">
      <div className="ccna-rest-tabs" role="tablist">
        {REST_EXAMPLES.map((item) => (
          <button
            key={item.verb}
            type="button"
            role="tab"
            aria-selected={item.verb === selectedVerb}
            className={`ccna-rest-tab ${item.verb === selectedVerb ? 'is-active' : ''}`}
            onClick={() => setSelectedVerb(item.verb)}
          >
            <bdi dir="ltr">{item.verb}</bdi>
          </button>
        ))}
      </div>

      <div className="ccna-rest-meta">
        <span>العملية (<bdi dir="ltr">CRUD</bdi>): <strong>{active.crud}</strong></span>
        <span>رمز الاستجابة: <strong dir="ltr">{active.statusCode}</strong></span>
      </div>

      <div className="ccna-rest-endpoint" dir="ltr">
        <span className="ccna-rest-verb">{active.verb}</span>
        <code>{active.endpoint}</code>
      </div>

      <pre className="ccna-rest-json" dir="ltr">
        <code>{active.jsonPayload}</code>
      </pre>

      <p className="ccna-rest-summary">{active.summaryAr}</p>
    </section>
  );
}
