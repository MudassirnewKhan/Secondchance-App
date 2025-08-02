import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { urlConfig } from "../../config";
import { useAppContext } from '../../context/AppContext';

import './DetailsPage.css';

function DetailsPage() {
    const navigate = useNavigate();
    const { itemId } = useParams();
    const [gift, setGift] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [liveComments, setLiveComments] = useState([]);
    

    const { isLoggedIn } = useAppContext();

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/app/login');
        }

        window.scrollTo(0, 0);

        const fetchItem = async () => {
            try {
                const response = await fetch(`${urlConfig.backendUrl}/api/secondchance/items/${itemId}`);
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const data = await response.json();
                console.log("[Fetch Success] Item data:", data);
                setGift({
                    ...data,
                    comments: data.comments || [], // Ensure comments always exists
                });
                setLiveComments(data.comments || []); // 👈 Add this line

            } catch (error) {
                console.error("[Fetch Error]", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchItem();
    }, [itemId, isLoggedIn, navigate]);

    const handleDeleteClick = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete this item?");
        if (!confirmDelete) return;

        try {
            const userId = sessionStorage.getItem("userId");
            console.log("[Delete Attempt] userId:", userId, "itemId:", itemId);

            const response = await fetch(`${urlConfig.backendUrl}/api/secondchance/items/${itemId}?userId=${userId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Failed to delete item");
            }

            alert("Item deleted successfully");
            navigate('/app');
        } catch (err) {
            console.error("[Delete Error]", err);
            alert("Error deleting item: " + err.message);
        }
    };

    const handleBackClick = () => {
        navigate(-1);
    };

    // Logging state values
    console.log("[Render] loading:", loading, "error:", error);
    console.log("[Render] gift:", gift);
    console.log("[Render] userId:", sessionStorage.getItem("userId"));

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!gift || typeof gift !== 'object') return <div className="container mt-5">Gift not found</div>;
     
    



      const handleAddComment = async () => {
        console.log("itemId:", itemId);
        console.log("comment:", newComment);


  if (!newComment.trim()) return;

  const user = sessionStorage.getItem("name") || "Anonymous";
  const newEntry = { author: user, comment: newComment.trim() };

  try {
    const response = await fetch(`${urlConfig.backendUrl}/api/secondchance/items/${itemId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newEntry),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to add comment");
    }

    // Update frontend state only after successful backend save
    const savedComment = await response.json(); // <-- contains _id
setLiveComments(prev => [savedComment, ...prev]);

    setNewComment('');
  } catch (err) {
    console.error("[Comment Error]", err);
    alert("Could not post comment: " + err.message);
  }
};



const handleDeleteComment = async (indexToDelete) => {
  const confirmDelete = window.confirm("Delete this comment?");
  if (!confirmDelete) return;

  try {
    const commentToDelete = liveComments[indexToDelete];
    console.log("[Delete Attempt] Comment:", commentToDelete);

    const response = await fetch(
      `${urlConfig.backendUrl}/api/secondchance/items/${itemId}/comments`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          author: commentToDelete.author,
          comment: commentToDelete.comment,
        }),
      }
    );

    const resText = await response.text();
    console.log("[Delete Response]", resText);

    if (!response.ok) {
      throw new Error(`Failed to delete comment: ${resText}`);
    }

    // Remove comment from UI
    setLiveComments(prev => prev.filter((_, i) => i !== indexToDelete));
  } catch (err) {
    console.error("[Comment Delete Error]", err);
    alert("Could not delete comment: " + err.message);
  }
};
















 
    return (
        <div className="container mt-5">
            <button className="btn btn-secondary mb-3" onClick={handleBackClick}>Back</button>
            <div className="card product-details-card">
                <div className="card-header text-white">
                    <h2 className="details-title">{gift.name}</h2>
                </div>
                <div className="card-body">
                    <div className="image-placeholder-large">
                        {gift.image ? (
                            <img src={urlConfig.backendUrl + gift.image} alt={gift.name} className="product-image-large" />
                        ) : (
                            <div className="no-image-available-large">No Image Available</div>
                        )}
                    </div>
                    <p><strong>Category:</strong> {gift.category}</p>
                    <p><strong>Condition:</strong> {gift.condition}</p>
                    <p><strong>Date Added:</strong> {gift.date_added}</p>
                    <p><strong>Age (Years):</strong> {gift.age_years}</p>
                    <p><strong>Description:</strong> {gift.description}</p>
                </div>
            </div>

            <div className="comments-section mt-4">
                <h3 className="mb-3">Comments</h3>
                {liveComments.length > 0 ? (
                    liveComments.map((comment, index) => (

                        <div key={index} className="card mb-3">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start">
  <p className="comment-author mb-1">
    <strong>{comment.author}:</strong>
  </p>
  {comment.author === (sessionStorage.getItem("name") || "Anonymous") && (
    <button
      className="btn btn-sm btn-outline-danger"
      onClick={() => handleDeleteComment(index)}
    >
      ✖
    </button>
  )}
</div>

                                <p className="comment-text">{comment.comment}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No comments yet.</p>
                )}
            </div>            
               <div className="add-comment-form mt-4">
              <h4>Add a Comment</h4>
              <textarea
                 value={newComment}
                 onChange={(e) => setNewComment(e.target.value)}
                  className="form-control mb-2"
                     rows="3"
                        placeholder="Write your comment here..."
                      />
          <button className="btn btn-primary" onClick={handleAddComment}>Post Comment</button>
          </div>

             

            {isLoggedIn && gift.posted_by === sessionStorage.getItem("userId") && (
                <button className="btn btn-danger mb-3" onClick={handleDeleteClick}>
                    Delete Item
                </button>
            )}
        </div>
    );
}

export default DetailsPage;
