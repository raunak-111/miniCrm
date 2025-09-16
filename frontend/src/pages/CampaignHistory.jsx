import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { ArrowLeft, Users, Target, Calendar, CheckCircle, XCircle, Clock, Mail, RefreshCw } from 'lucide-react'
import { getCampaignById } from '../api/campaigns'

const CampaignHistory = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery(
    ['campaign', id],
    () => getCampaignById(id),
    { refetchInterval: 5000 } // Refresh every 5 seconds to show delivery progress
  )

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
        Error loading campaign: {error.message}
      </div>
    )
  }

  const { campaign, logs, stats } = data

  const getStatusIcon = (status) => {
    switch (status) {
      case 'SENT':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'FAILED':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'SENT':
        return 'bg-green-100 text-green-800'
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const totalMessages = stats.sent + stats.failed + stats.pending
  const deliveryRate = totalMessages > 0 ? ((stats.sent / totalMessages) * 100).toFixed(1) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/campaigns')}
          className="btn btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campaigns</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Campaign Details</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Status:</span>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(campaign.status)}
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                    {campaign.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Segment:</span>
                <span className="font-medium">{campaign.segmentId?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Audience Size:</span>
                <span className="font-medium">{campaign.audienceSize} customers</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="font-medium">{new Date(campaign.createdAt).toLocaleString()}</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-2">Message Template</h3>
              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
                {campaign.template}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Delivery Logs</h2>
              {stats.pending > 0 && (
                <div className="flex items-center text-sm text-yellow-600">
                  <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                  Delivery in progress...
                </div>
              )}
            </div>
            
            <div className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sent At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {logs?.map((log) => (
                      <tr key={log._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 text-gray-400 mr-2" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {log.customerId?.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {log.customerId?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(log.status)}
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(log.status)}`}>
                              {log.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Delivery Statistics
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                    <div>
                      <div className="text-2xl font-bold text-green-900">{stats.sent}</div>
                      <div className="text-sm text-green-700">Successfully Sent</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <XCircle className="w-6 h-6 text-red-600 mr-2" />
                    <div>
                      <div className="text-2xl font-bold text-red-900">{stats.failed}</div>
                      <div className="text-sm text-red-700">Failed</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <Clock className="w-6 h-6 text-yellow-600 mr-2" />
                    <div>
                      <div className="text-2xl font-bold text-yellow-900">{stats.pending}</div>
                      <div className="text-sm text-yellow-700">Pending</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Delivery Rate</span>
                  <span className="font-medium">{deliveryRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${deliveryRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Segment Info
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center">
                <Target className="w-4 h-4 text-gray-400 mr-2" />
                <span className="font-medium">{campaign.segmentId?.name}</span>
              </div>
              <div className="flex items-center">
                <Users className="w-4 h-4 text-gray-400 mr-2" />
                <span>{campaign.audienceSize} customers targeted</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                <span>Created by {campaign.createdBy?.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CampaignHistory
