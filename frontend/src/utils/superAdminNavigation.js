export const getSuperAdminHospitalDetailsPath = (hospital) =>
  `/super-admin/hospitals/${hospital?.id || hospital?._id}`;
