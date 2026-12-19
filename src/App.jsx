import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PageTitle from "./components/PageTitle.jsx";
import Home from "./pages/Home.jsx";

const ProductDetail = lazy(() => import("./pages/ProductDetail.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const ManageProducts = lazy(() => import("./pages/ManageProducts.jsx"));
const Users = lazy(() => import("./pages/Users.jsx"));
const UserDetail = lazy(() => import("./pages/UserDetail.jsx"));

function App() {
  return (
    <BrowserRouter>
      <PageTitle />
      <a
        href="#main-content"
        onClick={(event) => {
          const main = document.getElementById("main-content");

          if (main) {
            event.preventDefault();
            main.focus({ preventScroll: true });
            main.scrollIntoView({ block: "start" });
          }
        }}
        className="fixed -top-24 left-3 z-50 rounded bg-white px-4 py-3 font-semibold text-ink shadow focus:top-3"
      >
        Skip to content
      </a>
      <Header />

      <Suspense
        fallback={
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-330 px-10 py-20 text-center max-[680px]:px-4"
          >
            <p role="status" className="text-muted">
              Loading page...
            </p>
          </main>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/manage-products"
            element={
              <ProtectedRoute role="seller">
                <ManageProducts />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute role="seller">
                <Users />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users/:id"
            element={
              <ProtectedRoute role="seller">
                <UserDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <main
                id="main-content"
                tabIndex={-1}
                className="py-20 text-center"
              >
                <h1 className="text-3xl font-bold">Page not found</h1>

                <Link to="/" className="mt-4 inline-block text-brand underline">
                  Back to catalog
                </Link>
              </main>
            }
          />
        </Routes>
      </Suspense>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
