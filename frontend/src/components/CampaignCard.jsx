import { Link } from 'react-router-dom'
import { Calendar, Users, Target, CheckCircle, XCircle, Clock } from 'lucide-react'

const CampaignCard = ({ campaign }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'SENT':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'FAILED':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />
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

  const totalMessages = campaign.stats?.sent + campaign.stats?.failed + campaign.stats?.pending || 0
  const deliveryRate = totalMessages > 0 ? ((campaign.stats?.sent || 0) / totalMessages * 100).toFixed(1) : 0

  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
          <p className="mt-1 text-sm text-gray-600">
            Segment: {campaign.segmentId?.name}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon(campaign.status)}
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
            {campaign.status}
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center text-sm text-gray-600">
          <Users className="w-4 h-4 mr-2" />
          Audience: {campaign.audienceSize} customers
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="w-4 h-4 mr-2" />
          Created: {new Date(campaign.createdAt).toLocaleDateString()}
        </div>
      </div>

      {campaign.stats && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-green-600">{campaign.stats.sent || 0}</div>
              <div className="text-gray-500">Sent</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-red-600">{campaign.stats.failed || 0}</div>
              <div className="text-gray-500">Failed</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-yellow-600">{campaign.stats.pending || 0}</div>
              <div className="text-gray-500">Pending</div>
            </div>
          </div>
          
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Delivery Rate</span>
              <span className="font-medium">{deliveryRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${deliveryRate}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <Link
          to={`/campaigns/${campaign._id}`}
          className="btn btn-secondary w-full text-center"
        >
          View Details
        </Link>
      </div>
    </div>
  )
}

export default CampaignCard
