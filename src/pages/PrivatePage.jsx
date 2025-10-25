import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import PostCard from '../components/PostCard';
import Avatar from '../components/avatar';

function PrivatePage({ session }) {
  const [posts, setPosts] = useState([]);
  const [newPostText, setNewPostText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setPosts(data);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleSignOut = async () => await supabase.auth.signOut();

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (newPostText.trim() === '' && !file) return;

    let fileUrl = null;
    if (file) {
      const fileName = `${session.user.id}-${Date.now()}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, file);
      if (uploadError) return console.error(uploadError.message);

      const { data: urlData } = supabase.storage.from('media').getPublicUrl(uploadData.path);
      fileUrl = urlData.publicUrl;
    }

    const { error: insertError } = await supabase.from('posts').insert({
      text: newPostText,
      user_id: session.user.id,
      file_url: fileUrl,
      user_email: session.user.email,
    });

    if (!insertError) {
      setNewPostText('');
      setFile(null);
      document.getElementById('file-input').value = null;
      fetchPosts();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">MyFeed</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 hidden md:block">{session.user.email}</span>
          <Avatar name={session.user.email} />
          <button
            onClick={handleSignOut}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition duration-200"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6">
        <div className="p-5 mb-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <form onSubmit={handleCreatePost} className="flex items-start gap-4">
            <div className="hidden sm:block">
              <Avatar name={session.user.email} />
            </div>
            <div className="flex-1">
              <textarea
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="What's on your mind?"
                rows="3"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
              />
              <div className="flex justify-between items-center mt-3">
                <input
                  type="file"
                  id="file-input"
                  accept="image/*,video/*"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  Post
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          {loading ? (
            <p className="text-gray-500 text-center">Loading posts...</p>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                session={session}
                onUpdateOrDelete={fetchPosts}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default PrivatePage;
