import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-8xl font-extrabold gradient-text">404</h1>
      <p className="mt-4 text-lg text-slate-500">This page went missing in translation.</p>
      <Link to="/">
        <Button className="mt-8">Back to home</Button>
      </Link>
    </div>
  );
}
