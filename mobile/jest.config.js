module.exports = {
  preset: '@react-native/jest-preset',
  resolver: '<rootDir>/node_modules/react-native-reanimated/jest/resolver.js',
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  moduleNameMapper: {
    '^@react-native-async-storage/async-storage$':
      '@react-native-async-storage/async-storage/jest',
    '^lucide-react-native$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
    '^react-native-keychain$':
      '<rootDir>/__mocks__/react-native-keychain.ts',
    '^react-native-reanimated$':
      '<rootDir>/node_modules/react-native-reanimated/mock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-native-async-storage|@react-navigation|react-native-gesture-handler|react-native-reanimated|react-native-worklets|react-native-drawer-layout|@reduxjs|react-redux|immer|reselect|redux)/)',
  ],
};
