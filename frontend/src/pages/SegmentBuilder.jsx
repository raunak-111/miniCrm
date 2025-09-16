import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from 'react-query'
import { Save, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import RuleBuilder from '../components/RuleBuilder'
import { createSegment, previewSegment } from '../api/segments'

const SegmentBuilder = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [segmentName, setSegmentName] = useState('')
  const [rules, setRules] = useState({
    op: 'AND',
    children: [
      { type: 'condition', field: 'totalSpend', operator: '>', value: '' }
    ]
  })
  const [preview, setPreview] = useState(null)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)

  const createMutation = useMutation(createSegment, {
    onSuccess: () => {
      queryClient.invalidateQueries('segments')
      toast.success('Segment created successfully!')
      navigate('/segments')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create segment')
    }
  })

  const handlePreview = async () => {
    if (!isValidRules(rules)) {
      toast.error('Please fill in all rule values before previewing')
      return
    }

    setIsPreviewLoading(true)
    try {
      const result = await previewSegment(rules)
      setPreview(result)
    } catch (error) {
      toast.error('Failed to preview segment')
    } finally {
      setIsPreviewLoading(false)
    }
  }

  const handleSave = () => {
    if (!segmentName.trim()) {
      toast.error('Please enter a segment name')
      return
    }

    if (!isValidRules(rules)) {
      toast.error('Please fill in all rule values')
      return
    }

    createMutation.mutate({
      name: segmentName,
      rules
    })
  }

  const isValidRules = (rule) => {
    if (rule.type === 'condition') {
      return rule.field && rule.operator && rule.value !== ''
    }
    
    if (rule.op && rule.children) {
      return rule.children.every(child => isValidRules(child))
    }
    
    return false
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/segments')}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Segments</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Create New Segment</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="space-y-4">
              <div>
                <label className="label">Segment Name</label>
                <input
                  type="text"
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                  placeholder="e.g., High Value Customers"
                  className="input"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <RuleBuilder
              initialRules={rules}
              onChange={setRules}
              onPreview={handlePreview}
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleSave}
              disabled={createMutation.isLoading}
              className="btn btn-primary flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>
                {createMutation.isLoading ? 'Saving...' : 'Save Segment'}
              </span>
            </button>
            <button
              onClick={() => navigate('/segments')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Audience Preview
            </h3>
            
            {isPreviewLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
              </div>
            ) : preview ? (
              <div className="space-y-4">
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <div className="text-2xl font-bold text-primary-900">
                    {preview.count}
                  </div>
                  <div className="text-sm text-primary-700">
                    customers match this segment
                  </div>
                </div>

                {preview.sampleCustomers?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Sample Customers
                    </h4>
                    <div className="space-y-2">
                      {preview.sampleCustomers.map((customer) => (
                        <div
                          key={customer._id}
                          className="bg-gray-50 rounded p-3 text-sm"
                        >
                          <div className="font-medium">{customer.name}</div>
                          <div className="text-gray-600">{customer.email}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Spend: ${customer.totalSpend} • Visits: {customer.visits}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Click "Preview Audience" to see matching customers
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Tips
            </h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Start with broad criteria and refine as needed</li>
              <li>• Use AND groups for strict matching</li>
              <li>• Use OR groups for flexible matching</li>
              <li>• Preview your audience before saving</li>
              <li>• Consider seasonal patterns in your rules</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SegmentBuilder
