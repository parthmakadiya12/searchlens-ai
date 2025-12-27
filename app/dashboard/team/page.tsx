'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, UserPlus, Copy, Check } from 'lucide-react';

interface TeamMember {
  id: string;
  email: string;
  name: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: string;
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  expiresAt: string;
  createdAt: string;
}

export default function TeamPage() {
  const { data: session } = useSession();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviting, setIsInviting] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER');
  const [copiedUrl, setCopiedUrl] = useState('');

  const isOwnerOrAdmin = session?.user?.role === 'OWNER' || session?.user?.role === 'ADMIN';

  useEffect(() => {
    fetchTeamData();
  }, []);

  const fetchTeamData = async () => {
    try {
      const [membersRes, invitationsRes] = await Promise.all([
        fetch('/api/team/members'),
        fetch('/api/team/invite'),
      ]);

      if (membersRes.ok) {
        const data = await membersRes.json();
        setMembers(data.members || []);
      }

      if (invitationsRes.ok) {
        const data = await invitationsRes.json();
        setInvitations(data.invitations || []);
      }
    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);

    try {
      const response = await fetch('/api/team/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          role: inviteRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Failed to send invitation');
        return;
      }

      // Success
      alert(`Invitation sent to ${inviteEmail}!`);
      setInviteEmail('');
      fetchTeamData(); // Refresh the list
    } catch (error) {
      console.error('Invitation error:', error);
      alert('Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  const copyInviteUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Team Management</h1>

      {/* Invite Section - Only for OWNER/ADMIN */}
      {isOwnerOrAdmin && (
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <UserPlus className="h-5 w-5 mr-2" />
            Invite Team Member
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Invite new members to join your organization. They will join your existing subscription.
          </p>

          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'MEMBER' | 'ADMIN')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
              >
                <option value="MEMBER">Member</option>
                <option value="ADMIN">Admin</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Admins can invite and manage team members
              </p>
            </div>

            <Button type="submit" disabled={isInviting || !inviteEmail}>
              {isInviting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Invitation'
              )}
            </Button>
          </form>
        </Card>
      )}

      {/* Pending Invitations */}
      {isOwnerOrAdmin && invitations.length > 0 && (
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Pending Invitations</h2>
          <div className="space-y-3">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium">{inv.email}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Role: {inv.role} • Expires: {new Date(inv.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-sm text-gray-500">Pending</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Team Members */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Team Members ({members.length})</h2>
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <div className="flex-1">
                <p className="font-medium">{member.name || member.email}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {member.email} • {member.role}
                  {!member.emailVerified && (
                    <span className="ml-2 text-yellow-600">• Email not verified</span>
                  )}
                </p>
              </div>
              <div className="text-sm text-gray-500">
                Joined {new Date(member.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>Note:</strong> All team members share the same organization subscription.
          Invited users join your existing trial or paid plan.
        </p>
      </div>
    </div>
  );
}
