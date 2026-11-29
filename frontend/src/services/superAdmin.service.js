import client from './api/client';

const superAdmin = {
  getHospitals: () => client.get('/v1/super-admin/hospitals'),
  getHospitalById: (id) => client.get(`/v1/super-admin/hospitals/${id}`),
};

export default superAdmin;
