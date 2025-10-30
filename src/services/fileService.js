import { supabase } from '../lib/supabase';

const BUCKET_NAME = 'files';

export const fileService = {
  async uploadFile(file, metadata, userId) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: fileRecord, error: dbError } = await supabase
      .from('files')
      .insert({
        user_id: userId,
        file_name: file.name,
        file_path: uploadData.path,
        file_size: file.size,
        file_type: file.type,
        requirement_type: metadata.requirementType,
        author: metadata.author,
        publication_date: metadata.publicationDate,
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return fileRecord;
  },

  async getFiles() {
    const { data, error } = await supabase
      .from('files')
      .select(`
        *,
        profiles:user_id (
          email,
          full_name
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getUserFiles(userId) {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async deleteFile(fileId, filePath) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (storageError) throw storageError;

    const { error: dbError } = await supabase
      .from('files')
      .delete()
      .eq('id', fileId);

    if (dbError) throw dbError;
  },

  async updateFile(fileId, metadata) {
    const { data, error } = await supabase
      .from('files')
      .update({
        requirement_type: metadata.requirementType,
        author: metadata.author,
        publication_date: metadata.publicationDate,
      })
      .eq('id', fileId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async downloadFile(filePath) {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(filePath);

    if (error) throw error;
    return data;
  },

  getPublicUrl(filePath) {
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return data.publicUrl;
  },

  async getFilesByDateRange(startDate, endDate) {
    const { data, error } = await supabase
      .from('files')
      .select(`
        *,
        profiles:user_id (
          email,
          full_name
        )
      `)
      .gte('publication_date', startDate)
      .lte('publication_date', endDate)
      .order('publication_date', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getFileStats() {
    const { data, error } = await supabase
      .from('files')
      .select(`
        id,
        user_id,
        publication_date,
        profiles:user_id (
          email,
          full_name
        )
      `);

    if (error) throw error;

    const statsByUser = data.reduce((acc, file) => {
      const userEmail = file.profiles?.email || 'Unknown';
      if (!acc[userEmail]) {
        acc[userEmail] = {
          email: userEmail,
          fullName: file.profiles?.full_name || 'Unknown',
          count: 0,
        };
      }
      acc[userEmail].count++;
      return acc;
    }, {});

    const statsByDate = data.reduce((acc, file) => {
      const date = file.publication_date;
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date]++;
      return acc;
    }, {});

    return {
      byUser: Object.values(statsByUser),
      byDate: Object.entries(statsByDate).map(([date, count]) => ({ date, count })),
      total: data.length,
    };
  },
};
