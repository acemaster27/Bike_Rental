import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="relative mb-8">
          <h1 className="text-[120px] sm:text-[180px] font-black text-gray-100 dark:text-gray-900 leading-none select-none">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-2">🛣️</div>
              <p className="text-xl font-bold gradient-text">Wrong Turn!</p>
            </div>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Looks like you took a detour. This road doesn't lead anywhere. Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/"><Button size="lg">Back to Home</Button></Link>
          <Link to="/bikes"><Button variant="ghost" size="lg">Browse Bikes</Button></Link>
        </div>
      </div>
    </div>
  );
}
