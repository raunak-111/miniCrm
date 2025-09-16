import api from './auth'

export const getSegments = async () => {
  const response = await api.get('/api/segments')
  return response.data
}

export const getSegmentById = async (id) => {
  const response = await api.get(`/api/segments/${id}`)
  return response.data
}

export const createSegment = async (segmentData) => {
  const response = await api.post('/api/segments', segmentData)
  return response.data
}

export const previewSegment = async (rules) => {
  const response = await api.post('/api/segments/preview', { rules })
  return response.data
}
