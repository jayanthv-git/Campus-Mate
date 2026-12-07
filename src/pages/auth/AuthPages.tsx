import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Eye, EyeOff, GraduationCap, KeyRound, Lock, Mail, Sparkles, UserPlus } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassButton,
  GlassCard,
  GlassIconButton,
  GlassInput,
  GlassNotification,
  GlassSelect,
  ModuleShell,
} from '../../components/glass';

type AuthMode = 'login' | 'register' | 'forgot' | 'onboarding';

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const setDemoAuth = useCampusStore((s) => s.setDemoAuth);
  const updateProfile = useCampusStore((s) => s.updateProfile);
  const profile = useCampusStore((s) => s.profile);

  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState(profile.name);
  const [rollNumber, setRollNumber] = useState(profile.rollNumber);
  const [department, setDepartment] = useState(profile.department);
  const [year, setYear] = useState(String(profile.year));
  const [skillsText, setSkillsText] = useState(profile.skills.join(', '));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode !== 'onboarding' && !validateEmail(email)) {
      setError('Enter a valid campus email address.');
      return;
    }
    if ((mode === 'login' || mode === 'register') && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if ((mode === 'register' || mode === 'onboarding') && name.trim().length < 2) {
      setError('Enter your full student name.');
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (mode === 'forgot') {
        setNotice('Demonstration notice: Password reset emails require Supabase Auth (Phase 4).');
        return;
      }
      if (mode === 'register') {
        const initials = name
          .trim()
          .split(/\s+/)
          .map((p) => p[0]?.toUpperCase() ?? '')
          .slice(0, 2)
          .join('');
        setDemoAuth(true, {
          name: name.trim(),
          email: email.trim(),
          rollNumber: rollNumber.trim() || 'CS24B1048',
          department,
          year: Number(year) || 2,
          avatarInitials: initials || 'CM',
        });
        navigate('/create-profile');
        return;
      }
      if (mode === 'onboarding') {
        updateProfile({
          name: name.trim(),
          department,
          year: Number(year) || 2,
          skills: skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        });
        navigate('/profile');
        return;
      }
      setDemoAuth(true, { email: email.trim() });
      navigate('/modules/student-dashboard');
    }, 350);
  };

  const handleDemoLogin = () => {
    setDemoAuth(true);
    navigate('/modules/student-dashboard');
  };

  return (
    <ModuleShell accentColor="#b4a0ff">
      <div style={{ maxWidth: 480, width: '100%', margin: '12px auto 0' }}>
        <GlassCard accentColor="#b4a0ff" style={{ padding: 28, display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'rgba(120, 87, 255, 0.2)',
                border: '1px solid rgba(180, 160, 255, 0.38)',
                display: 'grid',
                placeItems: 'center',
                color: '#d9ccff',
              }}
            >
              <GraduationCap size={22} />
            </span>
            <div>
              <div className="cm-mono-label">CAMPUSMATE ACCESS · PHASE 2 DEMO</div>
              <h1 style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 500 }}>
                {mode === 'login' && 'Student Sign In'}
                {mode === 'register' && 'Create Campus Account'}
                {mode === 'forgot' && 'Reset Password'}
                {mode === 'onboarding' && 'Complete Student Profile'}
              </h1>
            </div>
          </div>

          <GlassNotification
            tone="warning"
            title="Local Demonstration Auth Only"
            description="These flows validate locally and simulate a student session. Real Supabase Auth & encrypted credentials arrive in Phase 4."
          />

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }} noValidate>
            {(mode === 'register' || mode === 'onboarding') && (
              <GlassInput
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Kulkarni"
                required
              />
            )}

            {mode !== 'onboarding' && (
              <GlassInput
                label="Campus Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@campusmate.edu.in"
                icon={<Mail size={15} />}
                required
              />
            )}

            {(mode === 'login' || mode === 'register') && (
              <GlassInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                icon={<Lock size={15} />}
                rightAction={
                  <GlassIconButton
                    size="sm"
                    label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </GlassIconButton>
                }
                required
              />
            )}

            {(mode === 'register' || mode === 'onboarding') && (
              <>
                <div className="cm-grid-2">
                  <GlassInput
                    label="Roll Number"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="CS24B1048"
                  />
                  <GlassSelect
                    label="Academic Year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    options={[
                      { value: '1', label: '1st Year' },
                      { value: '2', label: '2nd Year' },
                      { value: '3', label: '3rd Year' },
                      { value: '4', label: '4th Year' },
                    ]}
                  />
                </div>
                <GlassSelect
                  label="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  options={[
                    { value: 'Computer Science & Engineering', label: 'Computer Science & Engineering' },
                    { value: 'Electronics & Communication', label: 'Electronics & Communication' },
                    { value: 'Design & Human Factors', label: 'Design & Human Factors' },
                    { value: 'Mechanical & Sustainability', label: 'Mechanical & Sustainability' },
                    { value: 'Mathematics & Computing', label: 'Mathematics & Computing' },
                  ]}
                />
              </>
            )}

            {mode === 'onboarding' && (
              <GlassInput
                label="Skills (comma-separated)"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, TypeScript, UI/UX Design"
              />
            )}

            {error && <div className="cm-field-error" role="alert">{error}</div>}
            {notice && <GlassNotification tone="info" title={notice} />}

            <GlassButton type="submit" variant="primary" loading={loading} size="lg">
              {mode === 'login' && 'Continue to CampusMate (Demo)'}
              {mode === 'register' && 'Create Demo Account'}
              {mode === 'forgot' && 'Preview Reset Request'}
              {mode === 'onboarding' && 'Save Profile & Continue'}
            </GlassButton>
          </form>

          {mode === 'login' && (
            <GlassButton
              type="button"
              variant="accent"
              onClick={handleDemoLogin}
              iconLeft={<Sparkles size={15} />}
            >
              Quick Demo Student Session ({profile.name})
            </GlassButton>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 10,
              fontSize: 12,
              color: 'var(--cm-muted)',
              paddingTop: 10,
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {mode !== 'login' ? (
              <Link to="/login" style={{ textDecoration: 'none' }}>
                ← Back to Sign In
              </Link>
            ) : (
              <Link to="/forgot-password" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <KeyRound size={12} /> Forgot password?
              </Link>
            )}
            {mode !== 'register' && (
              <Link to="/register" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <UserPlus size={12} /> Register student account
              </Link>
            )}
          </div>
        </GlassCard>
      </div>
    </ModuleShell>
  );
}
