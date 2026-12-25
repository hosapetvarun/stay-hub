import { Link } from "react-router";
import { useEffect, useState } from "react";
import { MessageCircle, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";
import { useAuth } from "../context/AuthContext";
import {
    fetchConversations,
    fetchConversation,
    sendConversationMessage
} from "../services/messageService";

function MessagesPage() {
    const { isAuthenticated } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] =
        useState(null);
    const [messages, setMessages] = useState([]);
    const [body, setBody] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        fetchConversations()
            .then(setConversations)
            .catch((loadError) => {
                setError(
                    loadError?.response?.data?.message ||
                    "Messaging tables are not available yet."
                );
            });
    }, [isAuthenticated]);

    async function openConversation(conversation) {
        setActiveConversation(conversation);
        setError("");

        try {
            const result =
                await fetchConversation(conversation.id);
            setMessages(result.messages);
        } catch (loadError) {
            setError(
                loadError?.response?.data?.message ||
                "Unable to load conversation."
            );
        }
    }

    async function handleSend(event) {
        event.preventDefault();

        if (!activeConversation || !body.trim()) {
            return;
        }

        try {
            await sendConversationMessage(
                activeConversation.id,
                body.trim()
            );
            setBody("");
            const result =
                await fetchConversation(
                    activeConversation.id
                );
            setMessages(result.messages);
        } catch (sendError) {
            setError(
                sendError?.response?.data?.message ||
                "Unable to send message."
            );
        }
    }

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container">
                    <header className="content-page-header">
                        <span className="eyebrow">MESSAGING</span>
                        <h1>Your conversations</h1>
                        <p>
                            {!isAuthenticated
                                ? "Sign in to access guest-host conversations."
                                : "Authenticated REST conversations. Message delivery depends on the database migration."}
                        </p>
                    </header>

                    {error && (
                        <p className="page-error" role="alert">
                            {error}
                        </p>
                    )}

                    {isAuthenticated ? (
                        <div className="messages-layout">
                            <aside className="conversation-list">
                                {conversations.length === 0 ? (
                                    <p className="host-empty">
                                        No conversations yet.
                                    </p>
                                ) : conversations.map(
                                    (conversation) => (
                                        <button
                                            type="button"
                                            key={conversation.id}
                                            className={
                                                activeConversation?.id ===
                                                conversation.id
                                                    ? "conversation-item active"
                                                    : "conversation-item"
                                            }
                                            onClick={() =>
                                                openConversation(
                                                    conversation
                                                )
                                            }
                                        >
                                            <strong>
                                                {conversation.property_title}
                                            </strong>
                                        </button>
                                    )
                                )}
                            </aside>

                            <section className="conversation-panel">
                                {!activeConversation ? (
                                    <div className="preview-page">
                                        <div className="preview-icon">
                                            <MessageCircle size={32} />
                                        </div>
                                        <p>
                                            Select a conversation.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <h2>
                                            {activeConversation.property_title}
                                        </h2>
                                        <div className="message-history">
                                            {messages.map((message) => (
                                                <article
                                                    className="message-bubble"
                                                    key={message.id}
                                                >
                                                    <strong>
                                                        {message.full_name}
                                                    </strong>
                                                    <p>{message.body}</p>
                                                </article>
                                            ))}
                                        </div>
                                        <form
                                            className="message-composer"
                                            onSubmit={handleSend}
                                        >
                                            <input
                                                value={body}
                                                maxLength={2000}
                                                onChange={(event) =>
                                                    setBody(
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Write a message..."
                                            />
                                            <button
                                                type="submit"
                                                className="primary-button"
                                            >
                                                Send
                                            </button>
                                        </form>
                                    </>
                                )}
                            </section>
                        </div>
                    ) : (
                        <div className="preview-page">
                            <Link to="/login" className="primary-button">
                                Log in
                            </Link>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default MessagesPage;
