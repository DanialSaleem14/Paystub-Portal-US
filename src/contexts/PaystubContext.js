import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, handleSupabaseError } from '../lib/supabase';
import { useAuth } from './AuthContext';

const PaystubContext = createContext();

export const usePaystubs = () => {
  const context = useContext(PaystubContext);
  if (!context) {
    throw new Error('usePaystubs must be used within a PaystubProvider');
  }
  return context;
};

export const PaystubProvider = ({ children }) => {
  const [paystubs, setPaystubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Load paystubs when user changes
  useEffect(() => {
    if (user) {
      loadPaystubs();
    } else {
      setPaystubs([]);
      setLoading(false);
    }
  }, [user]);

  const loadPaystubs = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('paystubs')
        .select('*')
        .order('created_at', { ascending: false });

      // If user is employee, only show their paystubs
      if (user?.role === 'employee') {
        query = query.eq('employee_id', user.employeeId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPaystubs(data || []);
    } catch (error) {
      handleSupabaseError(error, 'load paystubs');
      setPaystubs([]);
    } finally {
      setLoading(false);
    }
  };

  const addPaystub = async (paystubData) => {
    try {
      setLoading(true);
      
      const newPaystub = {
        ...paystubData,
        created_by: user.id,
        deductions: paystubData.deductions || {}
      };

      // Handle file upload if attachment exists
      let attachmentUrl = null;
      let attachmentName = null;
      
      if (paystubData.attachment && paystubData.attachmentData) {
        const fileExt = paystubData.attachment.name.split('.').pop();
        const fileName = `${Date.now()}_${paystubData.employeeId}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('paystub-attachments')
          .upload(fileName, paystubData.attachmentData);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('paystub-attachments')
          .getPublicUrl(fileName);

        attachmentUrl = urlData.publicUrl;
        attachmentName = paystubData.attachment.name;
      }

      const { data, error } = await supabase
        .from('paystubs')
        .insert([{
          ...newPaystub,
          attachment_url: attachmentUrl,
          attachment_name: attachmentName
        }])
        .select()
        .single();

      if (error) throw error;

      setPaystubs(prev => [data, ...prev]);
      return { success: true, paystub: data };
    } catch (error) {
      handleSupabaseError(error, 'add paystub');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const updatePaystub = async (id, updateData) => {
    try {
      setLoading(true);
      
      // Handle file upload if new attachment
      let attachmentUrl = updateData.attachment_url;
      let attachmentName = updateData.attachment_name;
      
      if (updateData.attachment && updateData.attachmentData) {
        const fileExt = updateData.attachment.name.split('.').pop();
        const fileName = `${Date.now()}_${updateData.employeeId}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('paystub-attachments')
          .upload(fileName, updateData.attachmentData);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('paystub-attachments')
          .getPublicUrl(fileName);

        attachmentUrl = urlData.publicUrl;
        attachmentName = updateData.attachment.name;
      }

      const { data, error } = await supabase
        .from('paystubs')
        .update({
          ...updateData,
          attachment_url: attachmentUrl,
          attachment_name: attachmentName,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setPaystubs(prev => 
        prev.map(paystub => 
          paystub.id === id ? data : paystub
        )
      );
      
      return { success: true, paystub: data };
    } catch (error) {
      handleSupabaseError(error, 'update paystub');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const deletePaystub = async (id) => {
    try {
      setLoading(true);
      
      // Get paystub to check for attachment
      const { data: paystub, error: fetchError } = await supabase
        .from('paystubs')
        .select('attachment_url')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      // Delete attachment from storage if exists
      if (paystub?.attachment_url) {
        const fileName = paystub.attachment_url.split('/').pop();
        await supabase.storage
          .from('paystub-attachments')
          .remove([fileName]);
      }

      // Delete paystub
      const { error } = await supabase
        .from('paystubs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setPaystubs(prev => prev.filter(paystub => paystub.id !== id));
      return { success: true };
    } catch (error) {
      handleSupabaseError(error, 'delete paystub');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const getPaystubsByEmployee = (employeeId) => {
    return paystubs.filter(paystub => paystub.employee_id === employeeId);
  };

  const getEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, employee_id, email, role')
        .eq('role', 'employee')
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      handleSupabaseError(error, 'get employees');
      return [];
    }
  };

  const downloadAttachment = async (paystub) => {
    try {
      if (!paystub.attachment_url) {
        throw new Error('No attachment found');
      }

      const response = await fetch(paystub.attachment_url);
      if (!response.ok) throw new Error('Failed to download file');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = paystub.attachment_name || 'attachment';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      handleSupabaseError(error, 'download attachment');
    }
  };

  const updateEmployeeNameInPaystubs = async (employeeId, newName) => {
    try {
      const { error } = await supabase
        .from('paystubs')
        .update({ employee_name: newName })
        .eq('employee_id', employeeId);

      if (error) throw error;

      // Update local state
      setPaystubs(prev =>
        prev.map(paystub =>
          paystub.employee_id === employeeId
            ? { ...paystub, employee_name: newName }
            : paystub
        )
      );
    } catch (error) {
      handleSupabaseError(error, 'update employee name in paystubs');
    }
  };

  const value = {
    paystubs,
    loading,
    addPaystub,
    updatePaystub,
    deletePaystub,
    getPaystubsByEmployee,
    getEmployees,
    downloadAttachment,
    updateEmployeeNameInPaystubs,
    loadPaystubs
  };

  return (
    <PaystubContext.Provider value={value}>
      {children}
    </PaystubContext.Provider>
  );
};