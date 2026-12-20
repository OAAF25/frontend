import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Customize from './pages/Customize';
import About from './pages/About';
import Reviews from './pages/Reviews';
import Contact from './pages/Contact';
import ReturnPolicy from './pages/ReturnPolicy';
import Terms from './pages/Terms';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Orders from './pages/Orders';
import Addresses from './pages/Addresses';
import OrderDetail from './pages/OrderDetail';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrderDetail from './pages/admin/OrderDetail';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/customize" element={<Customize />} />
      <Route path="/about" element={<About />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/return-policy" element={<ReturnPolicy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/account/addresses" element={<Addresses />} />
      <Route path="/orders/:code" element={<OrderDetail />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/orders/:code" element={<AdminOrderDetail />} />
    </Routes>
  );
}
