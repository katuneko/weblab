import './app/styles.css';
import { renderErrorPage } from './app/pages/ErrorPage';
import { renderHomePage } from './app/pages/HomePage';
import { renderModuleHostPage } from './app/pages/ModuleHostPage';
import { renderModuleListPage } from './app/pages/ModuleListPage';
import { createViewRoot } from './app/view-root';
import { Route, Router } from './app/router';
import { moduleRegistry } from './platform/ModuleRegistry';

const appRoot = document.getElementById('app-root');
if (!appRoot) {
  throw new Error('Missing #app-root container');
}

let router: Router | null = null;
let renderToken = 0;
let viewRoot: ReturnType<typeof createViewRoot>;
let pageRoot: HTMLElement;

const render = async (route: Route) => {
  const token = ++renderToken;
  switch (route.name) {
    case 'home':
      viewRoot.setActive('home');
      renderHomePage(pageRoot, {
        onNavigateModules: () => router?.navigate({ name: 'module-list' }),
      });
      break;
    case 'module-list':
      viewRoot.setActive('modules');
      renderModuleListPage(pageRoot, {
        modules: moduleRegistry.getVisible(),
        onSelect: (id) => router?.navigate({ name: 'module-host', moduleId: id }),
      });
      break;
    case 'module-host':
      viewRoot.setActive('modules');
      {
        const meta = moduleRegistry.findById(route.moduleId);
        if (!meta) {
          renderErrorPage(pageRoot, {
            message: 'Module not found.',
            onBackHome: () => router?.navigate({ name: 'home' }),
          });
          break;
        }
        await renderModuleHostPage(pageRoot, {
          meta,
          onBack: () => router?.navigate({ name: 'module-list' }),
        });
        if (token !== renderToken) {
          return;
        }
      }
      break;
    default:
      renderErrorPage(pageRoot, {
        message: 'Unknown route',
        onBackHome: () => router?.navigate({ name: 'home' }),
      });
  }
};

viewRoot = createViewRoot(appRoot, (target) => {
  if (target === 'home') {
    router?.navigate({ name: 'home' });
  } else {
    router?.navigate({ name: 'module-list' });
  }
});
pageRoot = viewRoot.pageRoot;
router = new Router((route) => {
  void render(route);
});
