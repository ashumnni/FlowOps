'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from './api';
import { useRouter } from 'next/navigation';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: 'SUPER_ADMIN' | 'ORG_ADMIN' | 'MANAGER' | 'EMPLOYEE';
  designation?: string;
  department?: string;
  isSuperAdmin?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  organization: Organization | null;
  organizations: Organization[];
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, orgName: string) => Promise<void>;
  logout: () => void;
  switchOrganization: (orgId: string) => void;
  quickDemoLogin: (role: 'SUPER_ADMIN' | 'ORG_ADMIN' | 'MANAGER' | 'EMPLOYEE') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem('flowops_token');
    const savedOrg = localStorage.getItem('flowops_org');

    if (savedToken) {
      setToken(savedToken);
      if (savedOrg) {
        try {
          setOrganization(JSON.parse(savedOrg));
        } catch (e) {}
      }

      apiFetch('/auth/me', { token: savedToken })
        .then((data) => {
          setUser(data.user);
          if (data.organization) {
            setOrganization(data.organization);
            localStorage.setItem('flowops_org', JSON.stringify(data.organization));
            localStorage.setItem('flowops_org_id', data.organization.id);
          }
          if (data.organizations) {
            setOrganizations(data.organizations);
          }
        })
        .catch(() => {
          localStorage.removeItem('flowops_token');
          localStorage.removeItem('flowops_org');
          localStorage.removeItem('flowops_org_id');
          setUser(null);
          setOrganization(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      });

      setToken(data.token);
      setUser(data.user);
      setOrganization(data.organization);
      if (data.memberships) {
        setOrganizations(
          data.memberships.map((m: any) => ({
            id: m.organizationId,
            name: m.name,
            role: m.role,
            slug: m.name.toLowerCase().replace(/\s+/g, '-'),
          }))
        );
      }

      localStorage.setItem('flowops_token', data.token);
      if (data.organization) {
        localStorage.setItem('flowops_org', JSON.stringify(data.organization));
        localStorage.setItem('flowops_org_id', data.organization.id);
      }

      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, pass: string, orgName: string) => {
    setLoading(true);
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password: pass, organizationName: orgName }),
      });

      setToken(data.token);
      setUser(data.user);
      setOrganization(data.organization);
      setOrganizations([data.organization]);

      localStorage.setItem('flowops_token', data.token);
      localStorage.setItem('flowops_org', JSON.stringify(data.organization));
      localStorage.setItem('flowops_org_id', data.organization.id);

      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('flowops_token');
    localStorage.removeItem('flowops_org');
    localStorage.removeItem('flowops_org_id');
    setUser(null);
    setOrganization(null);
    setOrganizations([]);
    setToken(null);
    router.push('/login');
  };

  const switchOrganization = (orgId: string) => {
    const selected = organizations.find((o) => o.id === orgId);
    if (selected) {
      setOrganization(selected);
      localStorage.setItem('flowops_org', JSON.stringify(selected));
      localStorage.setItem('flowops_org_id', selected.id);
      window.location.reload();
    }
  };

  const quickDemoLogin = async (role: 'SUPER_ADMIN' | 'ORG_ADMIN' | 'MANAGER' | 'EMPLOYEE') => {
    const emailMap = {
      SUPER_ADMIN: 'superadmin@flowops.internal',
      ORG_ADMIN: 'alex.vance@acme.com',
      MANAGER: 'sarah.connor@acme.com',
      EMPLOYEE: 'marcus.brody@acme.com',
    };
    await login(emailMap[role], 'Password123!');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        organizations,
        token,
        loading,
        login,
        register,
        logout,
        switchOrganization,
        quickDemoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
