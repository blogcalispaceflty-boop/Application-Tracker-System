<?php

namespace App\Providers;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiting();
        Gate::define('access-ats', fn (User $user): bool => in_array($user->role, ['hr', 'admin', 'recruiter'], true));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Configure Redis-backed rate limiters for external portals and public forms.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('portal-webhooks', function (Request $request): Limit {
            $portal = (string) $request->route('portal', 'unknown');

            return Limit::perMinute(120)->by("portal:{$portal}:{$request->ip()}");
        });

        RateLimiter::for('public-application', function (Request $request): Limit {
            return Limit::perMinute(10)->by("apply:{$request->ip()}");
        });
    }
}
