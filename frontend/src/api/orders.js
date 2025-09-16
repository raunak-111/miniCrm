import api from './auth'

export const getOrders = async (page = 1, limit = 10) => {
  const response = await api.get(`/api/orders?page=${page}&limit=${limit}`)
  return response.data
}

export const createOrder = async (orderData) => {
  const response = await api.post('/api/orders', orderData)
  return response.data
}

export const getOrdersByCustomer = async (customerId) => {
  const response = await api.get(`/api/orders/customer/${customerId}`)
  return response.data
}
