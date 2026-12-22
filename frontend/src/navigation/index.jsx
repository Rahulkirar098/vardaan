import { BrowserRouter } from 'react-router-dom';
import RootStack from './stack';

export function RootNavigator() {
  return (
    <BrowserRouter>
      <RootStack />
    </BrowserRouter>
  );
}

export default RootNavigator;
