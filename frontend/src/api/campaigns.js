import api from './auth'

export const getCampaigns = async () => {
  const response = await api.get('/api/campaigns')
  return response.data
}

export const getCampaignById = async (id) => {
  const response = await api.get(`/api/campaigns/${id}`)
  return response.data
}

export const createCampaign = async (campaignData) => {
  const response = await api.post('/api/campaigns', campaignData)
  return response.data
}
