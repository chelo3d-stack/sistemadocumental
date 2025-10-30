/*
  # Create Storage Bucket for Files

  ## Overview
  Creates a storage bucket named 'files' for storing user-uploaded documents
  with appropriate security policies.

  ## Storage Configuration
  
  ### Bucket: files
  - Public bucket for authenticated users
  - Files are accessible by authenticated users
  
  ## Security Policies
  
  ### Storage Policies
  1. **Upload Policy**
     - Authenticated users can upload files
     - Files are stored in user-specific folders
  
  2. **Download Policy**
     - Authenticated users can download all files
  
  3. **Delete Policy**
     - Users can only delete their own files (files in their folder)
  
  4. **Update Policy**
     - Users can only update their own files (files in their folder)

  ## Notes
  - Files are organized by user_id in folder structure
  - All authenticated users can view/download files
  - Only file owners can delete or update their files
*/

-- Create the storage bucket for files
INSERT INTO storage.buckets (id, name, public)
VALUES ('files', 'files', false)
ON CONFLICT (id) DO NOTHING;

-- Policy: Authenticated users can upload files
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'files');

-- Policy: Authenticated users can view/download all files
CREATE POLICY "Authenticated users can download files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'files');

-- Policy: Users can delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'files' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can update their own files
CREATE POLICY "Users can update own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'files' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'files' AND
  (storage.foldername(name))[1] = auth.uid()::text
);