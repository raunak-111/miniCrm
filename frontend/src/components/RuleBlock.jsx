import { X, Plus } from 'lucide-react'

const RuleBlock = ({ rule, onChange, onRemove, canRemove = true }) => {
  const fields = [
    { value: 'totalSpend', label: 'Total Spend' },
    { value: 'visits', label: 'Visits' },
    { value: 'lastOrderAt', label: 'Last Order Date' },
    { value: 'isActive', label: 'Is Active' }
  ]

  const operators = {
    totalSpend: [
      { value: '>', label: 'Greater than' },
      { value: '<', label: 'Less than' },
      { value: '==', label: 'Equal to' },
      { value: '!=', label: 'Not equal to' }
    ],
    visits: [
      { value: '>', label: 'Greater than' },
      { value: '<', label: 'Less than' },
      { value: '==', label: 'Equal to' },
      { value: '!=', label: 'Not equal to' }
    ],
    lastOrderAt: [
      { value: 'before', label: 'Before' },
      { value: 'after', label: 'After' }
    ],
    isActive: [
      { value: '==', label: 'Is' },
      { value: '!=', label: 'Is not' }
    ]
  }

  const handleFieldChange = (field) => {
    const newRule = {
      ...rule,
      field,
      operator: operators[field]?.[0]?.value || '>',
      value: field === 'isActive' ? 'true' : ''
    }
    onChange(newRule)
  }

  const handleOperatorChange = (operator) => {
    onChange({ ...rule, operator })
  }

  const handleValueChange = (value) => {
    onChange({ ...rule, value })
  }

  if (rule.op) {
    // This is a group rule (AND/OR)
    return (
      <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <select
              value={rule.op}
              onChange={(e) => onChange({ ...rule, op: e.target.value })}
              className="px-3 py-1 border border-gray-300 rounded text-sm font-medium"
            >
              <option value="AND">AND</option>
              <option value="OR">OR</option>
            </select>
            <span className="text-sm text-gray-600">group</span>
          </div>
          {canRemove && (
            <button
              onClick={onRemove}
              className="text-red-500 hover:text-red-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="space-y-3">
          {rule.children?.map((child, index) => (
            <RuleBlock
              key={index}
              rule={child}
              onChange={(newChild) => {
                const newChildren = [...rule.children]
                newChildren[index] = newChild
                onChange({ ...rule, children: newChildren })
              }}
              onRemove={() => {
                const newChildren = rule.children.filter((_, i) => i !== index)
                onChange({ ...rule, children: newChildren })
              }}
              canRemove={rule.children.length > 1}
            />
          ))}
        </div>
        
        <div className="mt-3 flex space-x-2">
          <button
            onClick={() => {
              const newChildren = [
                ...rule.children,
                { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
              ]
              onChange({ ...rule, children: newChildren })
            }}
            className="btn btn-secondary text-sm flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Condition</span>
          </button>
          <button
            onClick={() => {
              const newChildren = [
                ...rule.children,
                {
                  op: 'AND',
                  children: [
                    { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
                  ]
                }
              ]
              onChange({ ...rule, children: newChildren })
            }}
            className="btn btn-secondary text-sm flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Group</span>
          </button>
        </div>
      </div>
    )
  }

  // This is a condition rule
  return (
    <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-white">
      <select
        value={rule.field || 'totalSpend'}
        onChange={(e) => handleFieldChange(e.target.value)}
        className="input flex-1"
      >
        {fields.map((field) => (
          <option key={field.value} value={field.value}>
            {field.label}
          </option>
        ))}
      </select>
      
      <select
        value={rule.operator || '>'}
        onChange={(e) => handleOperatorChange(e.target.value)}
        className="input flex-1"
      >
        {operators[rule.field || 'totalSpend']?.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>
      
      {rule.field === 'isActive' ? (
        <select
          value={rule.value || 'true'}
          onChange={(e) => handleValueChange(e.target.value)}
          className="input flex-1"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      ) : rule.field === 'lastOrderAt' ? (
        <input
          type="date"
          value={rule.value || ''}
          onChange={(e) => handleValueChange(e.target.value)}
          className="input flex-1"
        />
      ) : (
        <input
          type="number"
          value={rule.value || ''}
          onChange={(e) => handleValueChange(e.target.value)}
          placeholder="Enter value"
          className="input flex-1"
        />
      )}
      
      {canRemove && (
        <button
          onClick={onRemove}
          className="text-red-500 hover:text-red-700 p-1"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

export default RuleBlock
