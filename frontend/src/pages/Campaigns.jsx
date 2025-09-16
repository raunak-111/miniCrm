import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useSearchParams } from 'react-router-dom'
import { Plus, Megaphone } from 'lucide-react'
import toast from 'react-hot-toast'
import CampaignCard from '../components/CampaignCard'
import { getCampaigns, createCampaign } from '../api/campaigns'
import { getSegments } from '../api/segments'

const Campaigns = () => {
  const [searchParams] = useSearchParams()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedSegmentId, setSelectedSegmentId] = useState(searchParams.get('segmentId') || '')
  const queryClient = useQueryClient()

  const { data: campaigns, isLoading, error } = useQuery('campaigns', getCampaigns)
  const { data: segments } = useQuery('segments', getSegments, {
    enabled: showCreateForm
  })

  const createMutation = useMutation(createCampaign, {
    onSuccess: () => {
      queryClient.invalidateQueries('campaigns')
      setShowCreateForm(false)
      toast.success('Campaign created and delivery started!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create campaign')
    }
  })

  useEffect(() => {
    const segmentId = searchParams.get('segmentId')
    if (segmentId) {
      setSelectedSegmentId(segmentId)
      setShowCreateForm(true)
    }
  }, [searchParams])

  const handleCreateCampaign = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const campaignData = {
      name: formData.get('name'),
      segmentId: formData.get('segmentId'),
      template: formData.get('template')
    }
    createMutation.mutate(campaignData)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center text-red-600 py-8">
        Error loading campaigns: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Campaign</span>
        </button>
      </div>

      {/* Create Campaign Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">Create New Campaign</h2>
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="label">Campaign Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="input"
                  placeholder="e.g., Black Friday Sale"
                />
              </div>
              
              <div>
                <label className="label">Target Segment</label>
                <select
                  name="segmentId"
                  required
                  value={selectedSegmentId}
                  onChange={(e) => setSelectedSegmentId(e.target.value)}
                  className="input"
                >
                  <option value="">Select a segment</option>
                  {segments?.map((segment) => (
                    <option key={segment._id} value={segment._id}>
                      {segment.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="label">Message Template</label>
                <textarea
                  name="template"
                  required
                  rows={4}
                  className="input"
                  placeholder="Hi {{name}}, we have a special offer just for you! Use code SAVE20 for 20% off your next purchase. Valid until {{date}}."
                />
                <p className="mt-1 text-sm text-gray-500">
                  You can use placeholders like {{name}}, {{email}}, etc. (Note: actual personalization would be implemented in a production system)
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={createMutation.isLoading}
                  className="btn btn-primary flex-1"
                >
                  {createMutation.isLoading ? 'Creating Campaign...' : 'Create & Send Campaign'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false)
                    setSelectedSegmentId('')
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {campaigns?.length === 0 ? (
        <div className="text-center py-12">
          <Megaphone className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No campaigns</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first campaign.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary flex items-center space-x-2 mx-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Campaign</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {campaigns?.map((campaign) => (
            <CampaignCard key={campaign._id} campaign={campaign} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Campaigns
