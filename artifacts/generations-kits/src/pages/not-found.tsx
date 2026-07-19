import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
      <div className="text-[12rem] font-black text-border leading-none mb-4 select-none">404</div>
      <h1 className="text-3xl md:text-4xl font-bold mb-4">Lost on the Pitch</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        The jersey or page you are looking for has been subbed off. It might have moved, or it might just be out of stock.
      </p>
      <Link href="/" className="px-8 py-4 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-colors">
        Return to Archive
      </Link>
    </div>
  );
}
