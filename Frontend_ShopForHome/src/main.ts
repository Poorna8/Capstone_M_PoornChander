// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { App } from './app/app';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { routes } from './app/app.routes';
import { appConfig } from './app/app.config';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './app/interceptors/auth.interceptor-interceptor';

// Angular Material date adapter
import { MatNativeDateModule } from '@angular/material/core';

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),

    // Tell the HttpClient to use interceptors registered in DI
    provideHttpClient(withInterceptorsFromDi()),

    // Register your AuthInterceptor
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },

    // Animations
    provideAnimations(),

    // Import providers from modules that need to be globally available.
    // MatNativeDateModule is required by Angular Material Datepicker when using native Date.
    importProvidersFrom(
      MatNativeDateModule
      // you can add more modules here if needed, e.g. MatIconModule, MatSnackBarModule etc.
    )
  ]
})
.catch(err => console.error(err));
