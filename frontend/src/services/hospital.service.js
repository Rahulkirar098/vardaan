import client from './api/client';

const hospital = {
  getMyHospital: () => client.get('/v1/hospitals/me'),
  getOverview: () => client.get('/v1/hospitals/overview'),
  createHospital: (body) => client.post('/v1/hospitals', body),
  updateHospital: (id, body) => client.patch(`/v1/hospitals/${id}`, body),
};

export default hospital;
