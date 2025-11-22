export type Route =
  | { name: 'home' }
  | { name: 'module-list' }
  | { name: 'module-host'; moduleId: string };

const parseLocation = (hash: string): Route => {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { name: 'home' };
  }
  if (parts[0] === 'modules') {
    if (parts[1]) {
      return { name: 'module-host', moduleId: parts[1] };
    }
    return { name: 'module-list' };
  }
  return { name: 'home' };
};

const routeToHash = (route: Route): string => {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'module-list':
      return '#/modules';
    case 'module-host':
      return `#/modules/${route.moduleId}`;
    default:
      return '#/';
  }
};

export class Router {
  private currentRoute: Route | null = null;

  constructor(private readonly onRouteChange: (route: Route) => void) {
    window.addEventListener('hashchange', () => this.handleChange());
    this.handleChange();
  }

  navigate(route: Route): void {
    const nextHash = routeToHash(route);
    if (location.hash === nextHash) {
      this.handleChange();
      return;
    }
    location.hash = nextHash;
  }

  getRoute(): Route | null {
    return this.currentRoute;
  }

  private handleChange() {
    this.currentRoute = parseLocation(location.hash);
    this.onRouteChange(this.currentRoute);
  }
}
