import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, handleSupabaseError } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          await fetchUserProfile(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const getInitialSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      
      if (session?.user) {
        await fetchUserProfile(session.user);
      }
    } catch (error) {
      handleSupabaseError(error, 'get session');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async (authUser) => {
    try {
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      const userData = {
        id: authUser.id,
        email: authUser.email,
        name: profile?.name || authUser.user_metadata?.name || 'Unknown',
        role: profile?.role || 'employee',
        employeeId: profile?.employee_id,
        ...profile
      };

      setUser(userData);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // If no profile exists, create a basic one
      setUser({
        id: authUser.id,
        email: authUser.email,
        name: authUser.user_metadata?.name || 'Unknown',
        role: 'employee'
      });
    }
  };

  const signUp = async (email, password, userData) => {
    try {
      setLoading(true);
      
      // Sign up user with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: userData.name
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name: userData.name,
          role: userData.role || 'employee',
          employee_id: userData.employeeId
        });

      if (profileError) throw profileError;

      return { success: true, user: authData.user };
    } catch (error) {
      handleSupabaseError(error, 'sign up');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      if (!data.user) throw new Error('Login failed');

      await fetchUserProfile(data.user);
      return { success: true };
    } catch (error) {
      handleSupabaseError(error, 'sign in');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      handleSupabaseError(error, 'sign out');
    }
  };

  const createEmployee = async (employeeData) => {
    try {
      // For now, we'll create users through regular signup
      // and then update their role in the database
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: employeeData.email,
        password: employeeData.password,
        options: {
          data: {
            name: employeeData.name
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: employeeData.email,
          name: employeeData.name,
          role: employeeData.role || 'employee',
          employee_id: employeeData.employeeId
        });

      if (profileError) throw profileError;

      return { success: true, userId: authData.user.id };
    } catch (error) {
      handleSupabaseError(error, 'create employee');
      return { success: false, error: error.message };
    }
  };

  const updateEmployee = async (userId, updateData) => {
    try {
      const { error } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', userId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      handleSupabaseError(error, 'update employee');
      return { success: false, error: error.message };
    }
  };

  const deleteEmployee = async (userId) => {
    try {
      // Delete user profile
      const { error: profileError } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (profileError) throw profileError;

      // Delete auth user (requires admin privileges)
      const { error: authError } = await supabase.auth.admin.deleteUser(userId);
      if (authError) throw authError;

      return { success: true };
    } catch (error) {
      handleSupabaseError(error, 'delete employee');
      return { success: false, error: error.message };
    }
  };

  const getAllEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'employee')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'get employees');
      return [];
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAllEmployees
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
