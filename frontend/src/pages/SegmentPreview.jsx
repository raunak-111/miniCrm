import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { ArrowLeft, Users, Mail, DollarSign, Calendar, Megaphone } from 'lucide-react'
import { getSegmentById, previewSegment } from '../api/segments'

const SegmentPreview = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: segment, isLoading: segmentLoading } = useQuery(
    ['segment', id],
    () => getSegmentById(id)
  )

  const { data: preview, isLoading: previewLoading } = useQuery(
    ['segment-preview', id],
    () => previewSegment(segment.rules),
    { enabled: !!segment }
  )

  if (segmentLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!segment) {
    return (
      <div className="text-center text-red-600 py-8">
        Segment not found
      </div>
    )
  }

  const renderRule = (rule, depth = 0) => {
    const indent = depth * 20

    if (rule.type === 'condition') {
      return (
        <div key={Math.random()} style={{ marginLeft: indent }} className="text-sm text-gray-700">
          <span className="font-medium">{rule.field}</span>{' '}
          <span className="text-gray-500">{rule.operator}</span>{' '}
          <span className="font-medium">{rule.value}</span>
        </div>
      )
    }

    if (rule.op) {
      return (
        <div key={Math.random()} style={{ marginLeft: indent }} className="space-y-1">
          <div className="text-sm font-medium text-gray-900">{rule.op}</div>
          {rule.children?.map(child => renderRule(child, depth + 1))}
        </div>
      )
    }

    return null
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
        <h1 className="text-2xl font-bold text-gray-900">{segment.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Segment Rules</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {renderRule(segment.rules)}
            </div>
          </div>

          {preview && preview.sampleCustomers?.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Sample Customers ({preview.sampleCustomers.length} of {preview.count})
              </h2>
              <div className="space-y-4">
                {preview.sampleCustomers.map((customer) => (
                  <div key={customer._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{customer.name}</h3>
                        <div className="mt-1 flex items-center text-sm text-gray-600">
                          <Mail className="w-4 h-4 mr-1" />
                          {customer.email}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="flex items-center text-gray-600">
                          <DollarSign className="w-4 h-4 mr-1" />
                          Total Spend
                        </div>
                        <div className="font-medium">${customer.totalSpend.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Visits</div>
                        <div className="font-medium">{customer.visits}</div>
                      </div>
                      <div>
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          Last Order
                        </div>
                        <div className="font-medium">
                          {customer.lastOrderAt 
                            ? new Date(customer.lastOrderAt).toLocaleDateString()
                            : 'Never'
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Audience Size
            </h3>
            
            {previewLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
              </div>
            ) : preview ? (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                <div className="flex items-center">
                  <Users className="w-8 h-8 text-primary-600 mr-3" />
                  <div>
                    <div className="text-2xl font-bold text-primary-900">
                      {preview.count}
                    </div>
                    <div className="text-sm text-primary-700">
                      customers match this segment
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Loading audience data...
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Segment Info
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600">Created by:</span>
                <div className="font-medium">{segment.createdBy?.name}</div>
              </div>
              <div>
                <span className="text-gray-600">Created on:</span>
                <div className="font-medium">
                  {new Date(segment.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <Link
              to={`/campaigns?segmentId=${segment._id}`}
              className="btn btn-primary w-full flex items-center justify-center space-x-2"
            >
              <Megaphone className="w-4 h-4" />
              <span>Create Campaign</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SegmentPreview
