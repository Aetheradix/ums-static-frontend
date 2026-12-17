import { Route, Routes } from 'react-router';
import List from './pages/List';

export default function BasicRegistrationApproval() {
  return (
    <Routes>
      <Route index element={<List />} />
    </Routes>
  );
}
