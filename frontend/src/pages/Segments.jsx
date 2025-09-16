import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { Plus, Target, Users, Calendar } from 'lucide-react'
import { getSegments } from '../api/segments'

const Segments = () => {
  const { data: segments, isLoading, error } = useQuery('segments', getSegments)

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
        Error loading segments: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Customer Segments</h1>
        <Link
          to="/segments/new"
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Segment</span>
        </Link>
      </div>

      {segments?.length === 0 ? (
        <div className="text-center py-12">
          <Target className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No segments</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first customer segment.
          </p>
          <div className="mt-6">
            <Link
              to="/segments/new"
              className="btn btn-primary flex items-center space-x-2 mx-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Segment</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {segments?.map((segment) => (
            <div key={segment._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{segment.name}</h3>
                  <p className="mt-1 text-sm text-gray-600">
                    Created by {segment.createdBy?.name}
                  </p>
                </div>
                <Target className="w-5 h-5 text-primary-500" />
              </div>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  Created {new Date(segment.createdAt).toLocaleDateString()}
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <Link
                    to={`/segments/${segment._id}/preview`}
                    className="btn btn-secondary text-sm flex-1 flex items-center justify-center space-x-1"
                  >
                    <Users className="w-4 h-4" />
                    <span>Preview</span>
                  </Link>
                  <Link
                    to={`/campaigns?segmentId=${segment._id}`}
                    className="btn btn-primary text-sm flex-1"
                  >
                    Create Campaign
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Segments
