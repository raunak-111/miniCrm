import { useState } from 'react'
import { Plus, Eye } from 'lucide-react'
import RuleBlock from './RuleBlock'

const RuleBuilder = ({ initialRules, onChange, onPreview }) => {
  const [rules, setRules] = useState(initialRules || {
    op: 'AND',
    children: [
      { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
    ]
  })

  const handleRulesChange = (newRules) => {
    setRules(newRules)
    onChange(newRules)
  }

  const addCondition = () => {
    const newRules = {
      ...rules,
      children: [
        ...rules.children,
        { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
      ]
    }
    handleRulesChange(newRules)
  }

  const addGroup = () => {
    const newRules = {
      ...rules,
      children: [
        ...rules.children,
        {
          op: 'AND',
          children: [
            { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
          ]
        }
      ]
    }
    handleRulesChange(newRules)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Segment Rules</h3>
        <button
          onClick={onPreview}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <Eye className="w-4 h-4" />
          <span>Preview Audience</span>
        </button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <RuleBlock
          rule={rules}
          onChange={handleRulesChange}
          onRemove={() => {}}
          canRemove={false}
        />
      </div>

      <div className="flex space-x-2">
        <button
          onClick={addCondition}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Condition</span>
        </button>
        <button
          onClick={addGroup}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Group</span>
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">Rule Builder Guide</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Total Spend:</strong> Customer's total purchase amount</li>
          <li>• <strong>Visits:</strong> Number of orders placed by customer</li>
          <li>• <strong>Last Order Date:</strong> Date of customer's most recent order</li>
          <li>• <strong>Is Active:</strong> Whether customer account is active</li>
          <li>• Use <strong>AND</strong> groups when all conditions must be true</li>
          <li>• Use <strong>OR</strong> groups when any condition can be true</li>
        </ul>
      </div>
    </div>
  )
}

export default RuleBuilder
