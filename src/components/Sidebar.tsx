'use client';

import { useDashboardStore, ColorRule } from '@/store/useDashboardStore';
import { Button, InputNumber, Select, Input, Popconfirm } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';

const Sidebar = () => {
  const { polygons, deletePolygon, rules, setRules } = useDashboardStore();

  const handleRuleChange = <K extends keyof ColorRule>(
    id: string,
    field: K,
    value: ColorRule[K]
  ) => {
    const newRules = rules.map(rule =>
      rule.id === id ? { ...rule, [field]: value } : rule
    );
    setRules(newRules);
  };

  const addRule = () => {
    const newRule: ColorRule = {
      id: `rule_${Date.now()}`,
      operator: '>=',
      value: 0,
      color: '#ffffff',
    };
    setRules([...rules, newRule]);
  };

  const removeRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
  };

  return (
    <div className="p-4 bg-gray-50 h-full overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Controls</h2>

      {/* Polygon List */}
      <h3 className="text-lg font-semibold mb-2">Polygons</h3>
      <div className="space-y-2 mb-6">
        {polygons.length === 0 && <p className="text-gray-500">No polygons drawn yet.</p>}
        {polygons.map(poly => (
          <div
            key={poly.id}
            className="flex items-center justify-between p-2 bg-white rounded shadow-sm"
          >
            <span>Polygon {poly.id.slice(-4)}</span>
            <Popconfirm
              title="Delete the polygon"
              description="Are you sure you want to delete this polygon?"
              onConfirm={() => deletePolygon(poly.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button icon={<DeleteOutlined />} danger size="small" />
            </Popconfirm>
          </div>
        ))}
      </div>

      {/* Color Rules */}
      <h3 className="text-lg font-semibold mb-2">Color Coding Rules (Temperature °C)</h3>
      <div className="space-y-3">
        {rules.map(rule => (
          <div key={rule.id} className="flex items-center space-x-2">
            <Input
              type="color"
              value={rule.color}
              onChange={e => handleRuleChange(rule.id, 'color', e.target.value)}
              style={{ width: '50px' }}
            />
            <Select
              value={rule.operator}
              onChange={val => handleRuleChange(rule.id, 'operator', val)}
              style={{ width: 80 }}
            >
              <Select.Option value=">=">≥</Select.Option>
              <Select.Option value=">">&gt;</Select.Option>
              <Select.Option value="<=">≤</Select.Option>
              <Select.Option value="<">&lt;</Select.Option>
              <Select.Option value="=">=</Select.Option>
            </Select>
            <InputNumber
              value={rule.value}
              onChange={val => handleRuleChange(rule.id, 'value', val ?? 0)}
            />
            <Button
              icon={<DeleteOutlined />}
              onClick={() => removeRule(rule.id)}
              danger
            />
          </div>
        ))}
        <Button type="dashed" onClick={addRule} block icon={<PlusOutlined />}>
          Add Rule
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
