import React from 'react';
import { supabase } from '../supabaseClient';
import Avatar from "./avatar";

const MediaDisplay = ({ url }) => {
  const isVideo = url.match(/\.(mp4|webm|ogg)$/i);
  const isImage = url.match(/\.(jpeg|jpg|gif|png|webp)$/i);

  if (isImage) return <img src={url} alt="Post" className="w-full mt-3 rounded-lg object-cover max-h-96" />;
  if (isVideo) return <video src={url} controls className="w-full mt-3 rounded-lg max-h-96" />;
  return null;
};

function PostCard({ post, session, onUpdateOrDelete }) {
  const isAuthor = session.user.id === post.user_id;

  const handleDelete = async () => {
    if (window.confirm('Delete this post?')) {
      const { error } = await supabase.from('posts').delete().match({ id: post.id });
      if (!error) onUpdateOrDelete();
    }
  };

  const handleEdit = async () => {
    const newText = window.prompt('Edit your post:', post.text);
    if (newText && newText.trim() !== '') {
      const { error } = await supabase.from('posts').update({ text: newText }).match({ id: post.id });
      if (!error) onUpdateOrDelete();
    }
  };

  return (
    <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition duration-200">
      <div className="flex items-center gap-3">
        <Avatar name={post.user_email || 'A'} />
        <div>
          <h3 className="font-semibold text-gray-800">{post.user_email || 'Anonymous'}</h3>
          <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</p>
        </div>
      </div>

      <div className="mt-3">
        {post.text && <p className="text-gray-700 whitespace-pre-wrap">{post.text}</p>}
        {post.file_url && <MediaDisplay url={post.file_url} />}
      </div>

      {isAuthor && (
        <div className="flex gap-4 mt-3 border-t border-gray-100 pt-2">
          <button onClick={handleEdit} className="text-xs font-medium text-gray-500 hover:text-blue-600">
            Edit
          </button>
          <button onClick={handleDelete} className="text-xs font-medium text-gray-500 hover:text-red-600">
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default PostCard;
