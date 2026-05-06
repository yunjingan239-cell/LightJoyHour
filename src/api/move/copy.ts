import request from '../request'

export const copySuccess = () => {
  return request.get('/copy-success')
}
