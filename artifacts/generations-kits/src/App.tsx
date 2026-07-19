import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AppProvider } from '@/hooks/use-app-context';
import { Suspense, lazy } from 'react';

import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FloatingButtons } from '@/components/layout/floating-buttons';
import { Home } from '@/pages/Home';
import { ProductDetail } from '@/pages/ProductDetail';
import NotFound from '@/pages/not-found';

// Lazy load heavy pages
const Search      = lazy(() => import('@/pages/Search').then(m => ({ default: m.Search })));
const Cart        = lazy(() => import('@/pages/Cart').then(m => ({ default: m.Cart })));
const Checkout    = lazy(() => import('@/pages/Checkout').then(m => ({ default: m.Checkout })));
const Account     = lazy(() => import('@/pages/Account').then(m => ({ default: m.Account })));
const OrderTrack  = lazy(() => import('@/pages/OrderTracking').then(m => ({ default: m.OrderTracking })));
const Admin       = lazy(() => import('@/pages/Admin').then(m => ({ default: m.Admin })));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 5 * 60 * 1000 } },
});

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Switch>
            <Route path="/"             component={Home} />
            <Route path="/jersey/:id"   component={ProductDetail} />
            <Route path="/search"       component={Search} />
            <Route path="/cart"         component={Cart} />
            <Route path="/checkout"     component={Checkout} />
            <Route path="/account/:tab" component={Account} />
            <Route path="/account"      component={Account} />
            <Route path="/track"        component={OrderTrack} />
            <Route path="/admin/:tab"   component={Admin} />
            <Route path="/admin"        component={Admin} />
            <Route                      component={NotFound} />
          </Switch>
        </Suspense>
      </main>
      <Footer />
      <FloatingButtons />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}
