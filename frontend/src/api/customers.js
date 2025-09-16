import api from './auth'

export const getCustomers = async (page = 1, limit = 10) => {
  const response = await api.get(`/api/customers?page=${page}&limit=${limit}`)
  return response.data
}

export const getCustomerById = async (id) => {
  const response = await api.get(`/api/customers/${id}`)
  return response.data
}

export const createCustomer = async (customerData) => {
  const response = await api.post('/api/customers', customerData)
  return response.data
}
