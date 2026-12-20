import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <>
      <Navbar />
      <AppRoutes />

      <footer className="footer text-center">
        &copy; {new Date().getFullYear()} LearnHub. Built with the MERN stack.
      </footer>
    </>
  );
}

export default App;
