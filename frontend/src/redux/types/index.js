/**
 * @typedef {'loading' | 'authenticated' | 'unauthenticated'} AuthStatus
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} [phone]
 * @property {'super_admin' | 'admin' | 'employee'} role
 * @property {string} [hospitalId]
 * @property {string} [hospitalName]
 * @property {string} [hospitalLocation]
 * @property {string} [employeeId]
 * @property {string} [positionName]
 * @property {string[]} [permissions]
 * @property {string[]} [modules]
 * @typedef {Object} AuthState
 * @property {AuthStatus} status
 * @property {User | null} user
 * @property {string | null} accessToken
 */

export {};
