import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import * as dataService from '../services/dataService';
import { Plus, Search, Trash2, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Save } from 'lucide-react';

interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Todo {
  id: string;
  userId: string;
  task: string;
  completed: boolean;
  createdAt: string;
}

export default function TeacherNotes() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTodoTask, setNewTodoTask] = useState('');
  const [showTodoInput, setShowTodoInput] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'teacher') {
      navigate('/student/dashboard');
      return;
    }

    loadData();
  }, [user, navigate]);

  useEffect(() => {
    filterNotes();
  }, [searchQuery, notes]);

  const loadData = async () => {
    try {
      if (!user?.id) return;

      // Load notes from Supabase
      const loadedNotes = await dataService.getNotesByUser(user.id);
      setNotes(loadedNotes);
      setFilteredNotes(loadedNotes);

      // Load todos from Supabase
      const loadedTodos = await dataService.getTodosByUser(user.id);
      setTodos(loadedTodos);

      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setNotes([]);
      setFilteredNotes([]);
      setTodos([]);
      setLoading(false);
    }
  };

  const filterNotes = () => {
    if (!searchQuery.trim()) {
      setFilteredNotes(notes);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredNotes(notes.filter(note => 
        note.title.toLowerCase().includes(query)
      ));
    }
  };

  const createNewNote = async () => {
    try {
      if (!user?.id) return;

      const now = new Date().toISOString();
      const newNote: Note = {
        id: 'note_' + Date.now(),
        userId: user.id,
        title: 'Untitled Note',
        content: '',
        createdAt: now,
        updatedAt: now
      };

      const createdNote = await dataService.createNote(newNote);
      if (createdNote) {
        const updatedNotes = [createdNote, ...notes];
        setNotes(updatedNotes);
        setSelectedNote(createdNote);
        
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
      }
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const updateNote = async (noteId: string, title: string, content: string) => {
    try {
      setIsSaving(true);

      const updatedNote = await dataService.updateNote(noteId, { title, content });
      
      if (updatedNote) {
        const updatedNotes = notes.map(n => n.id === noteId ? updatedNote : n);
        setNotes(updatedNotes);
        setSelectedNote(updatedNote);
      }

      setIsSaving(false);
    } catch (error) {
      console.error('Error updating note:', error);
      setIsSaving(false);
    }
  };

  const handleContentChange = () => {
    if (!selectedNote || !editorRef.current) return;

    const content = editorRef.current.innerHTML;

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout for auto-save
    saveTimeoutRef.current = setTimeout(() => {
      updateNote(selectedNote.id, selectedNote.title, content);
    }, 1000);
  };

  const handleTitleChange = (newTitle: string) => {
    if (!selectedNote) return;
    
    setSelectedNote({ ...selectedNote, title: newTitle });

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout for auto-save
    saveTimeoutRef.current = setTimeout(() => {
      updateNote(selectedNote.id, newTitle, editorRef.current?.innerHTML || '');
    }, 1000);
  };

  const deleteNote = async (noteId: string) => {
    if (!confirm('Yakin ingin menghapus catatan ini?')) return;

    try {
      const success = await dataService.deleteNote(noteId);
      
      if (success) {
        const updatedNotes = notes.filter(n => n.id !== noteId);
        setNotes(updatedNotes);
        
        if (selectedNote?.id === noteId) {
          setSelectedNote(null);
        }
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const createTodo = async () => {
    if (!newTodoTask.trim()) return;

    try {
      if (!user?.id) return;

      const newTodo: Todo = {
        id: 'todo_' + Date.now(),
        userId: user.id,
        task: newTodoTask,
        completed: false,
        createdAt: new Date().toISOString()
      };

      const createdTodo = await dataService.createTodo(newTodo);
      
      if (createdTodo) {
        const updatedTodos = [createdTodo, ...todos];
        setTodos(updatedTodos);
        setNewTodoTask('');
        setShowTodoInput(false);
      }
    } catch (error) {
      console.error('Error creating todo:', error);
    }
  };

  const toggleTodo = async (todoId: string, completed: boolean) => {
    try {
      const updatedTodo = await dataService.updateTodo(todoId, { completed: !completed });
      
      if (updatedTodo) {
        const updatedTodos = todos.map(t => 
          t.id === todoId ? updatedTodo : t
        );
        setTodos(updatedTodos);
      }
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = async (todoId: string) => {
    try {
      const success = await dataService.deleteTodo(todoId);
      
      if (success) {
        const updatedTodos = todos.filter(t => t.id !== todoId);
        setTodos(updatedTodos);
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const applyFormat = (command: string, value?: string) => {
    if (!editorRef.current) return;

    // Ensure editor is focused
    editorRef.current.focus();

    // Handle list commands manually for better control
    if (command === 'insertUnorderedList' || command === 'insertOrderedList') {
      const selection = document.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);

        // Check if we're already in a list of the same type
        let currentList: Node | null = range.commonAncestorContainer;
        if (currentList.nodeType === Node.TEXT_NODE) {
          currentList = (currentList as Text).parentElement;
        }

        // Find if we're in a list
        while (currentList && currentList !== editorRef.current) {
          const element = currentList as Element;
          if (element.tagName === 'UL' || element.tagName === 'OL') {
            // If we're in a list of the same type, remove it
            if ((command === 'insertUnorderedList' && element.tagName === 'UL') ||
                (command === 'insertOrderedList' && element.tagName === 'OL')) {
              // Convert list items back to paragraphs
              const listItems = element.querySelectorAll('li');
              const fragment = document.createDocumentFragment();

              listItems.forEach((li: Element, index: number) => {
                const p = document.createElement('p');
                p.innerHTML = li.innerHTML || '<br>';
                fragment.appendChild(p);
                if (index < listItems.length - 1) {
                  fragment.appendChild(document.createElement('br'));
                }
              });

              element.parentNode?.replaceChild(fragment, element);

              // Move cursor to the first paragraph
              const firstP = fragment.firstChild as Element;
              if (firstP) {
                const newRange = document.createRange();
                newRange.setStart(firstP, 0);
                newRange.setEnd(firstP, 0);
                selection.removeAllRanges();
                selection.addRange(newRange);
              }
              return;
            }
            break;
          }
          currentList = (currentList as Element).parentElement;
        }

        // Create new list
        const listType = command === 'insertUnorderedList' ? 'ul' : 'ol';
        const list = document.createElement(listType);
        const li = document.createElement('li');

        // Get selected content or create empty li
        const selectedContent = range.cloneContents();
        if (selectedContent.textContent?.trim()) {
          li.appendChild(selectedContent);
        } else {
          li.innerHTML = '<br>';
        }

        list.appendChild(li);

        // Replace selection with list
        range.deleteContents();
        range.insertNode(list);

        // Move cursor inside the new li
        const newRange = document.createRange();
        newRange.setStart(li, li.childNodes.length);
        newRange.setEnd(li, li.childNodes.length);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
      return;
    }

    // For other commands, use execCommand
    document.execCommand(command, false, value);

    // Keep focus on editor
    editorRef.current.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      const selection = document.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const currentNode = range.commonAncestorContainer;

        // Check if we're in a list item
        let listItem = currentNode.nodeType === Node.TEXT_NODE
          ? currentNode.parentElement
          : currentNode as Element;

        while (listItem && listItem.tagName !== 'LI') {
          listItem = listItem.parentElement;
        }

        if (listItem) {
          const list = listItem.parentElement;
          if (list && (list.tagName === 'UL' || list.tagName === 'OL')) {
            // If list item is empty, exit the list
            if (listItem.textContent?.trim() === '') {
              e.preventDefault();

              // Create a new paragraph after the list
              const p = document.createElement('p');
              p.innerHTML = '<br>';
              list.parentNode?.insertBefore(p, list.nextSibling);

              // Move cursor to the new paragraph
              const newRange = document.createRange();
              newRange.setStart(p, 0);
              newRange.setEnd(p, 0);
              selection.removeAllRanges();
              selection.addRange(newRange);
            } else {
              // Continue with default behavior (new list item)
              // The browser will handle creating the next <li>
            }
          }
        }
      }
    } else if (e.key === 'Backspace') {
      const selection = document.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const currentNode = range.commonAncestorContainer;

        // Check if we're at the beginning of a list item
        let listItem = currentNode.nodeType === Node.TEXT_NODE
          ? currentNode.parentElement
          : currentNode as Element;

        while (listItem && listItem.tagName !== 'LI') {
          listItem = listItem.parentElement;
        }

        if (listItem && range.startOffset === 0 && range.endOffset === 0) {
          // Check if this is the only list item in the list
          const list = listItem.parentElement;
          if (list && (list.tagName === 'UL' || list.tagName === 'OL')) {
            const listItems = list.querySelectorAll('li');
            if (listItems.length === 1 && listItem.textContent?.trim() === '') {
              e.preventDefault();

              // Convert list item to paragraph
              const p = document.createElement('p');
              p.innerHTML = '<br>';
              list.parentNode?.insertBefore(p, list);
              list.remove();

              // Move cursor to the new paragraph
              const newRange = document.createRange();
              newRange.setStart(p, 0);
              newRange.setEnd(p, 0);
              selection.removeAllRanges();
              selection.addRange(newRange);
            }
          }
        }
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    if (!name) return 'G';
    const names = name.split(' ');
    return names[0].charAt(0).toUpperCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('id-ID', options);
  };

  const selectNote = (note: Note) => {
    setSelectedNote(note);
    if (editorRef.current) {
      editorRef.current.innerHTML = note.content;
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#4fb6e1', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontFamily: 'Pixelify Sans, Helvetica', fontSize: '24px', fontWeight: 700 }}>Loading...</div>
      </div>
    );
  }


  return (
    <>
      <div className="teacher-notes screen">
        {/* Background Image */}
        <img 
          className="vector-bg"
          src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vector.png"
          alt="Vector"
        />

        {/* Left Sidebar Navigation */}
        <div className="nav-bar-left">
          <div className="nav-bar-container">
            <div className="nav-group">
              {/* Logo */}
              <div className="logo-wrapper" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <img className="puzzle-piece puzzle-1" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-24.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-2" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-25.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-3" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-26.svg" alt="puzzle" />
                <img className="puzzle-piece puzzle-4" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/puzzle-piece-27.svg" alt="puzzle" />
              </div>

              {/* Navigation Icons */}
              <div className="nav-icons-group">
                {/* Logout */}
                <div className="nav-icon logout-icon" onClick={handleLogout}>
                  <div className="icon-circle"></div>
                  <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-logout-1.svg" alt="Logout" />
                </div>

                <div className="nav-icons-subgroup">
                  {/* Notification */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/notifications')}>
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/692122f690818c362423c0a7/img/vuesax-outline-notification-bing-1.svg" alt="Notification" />
                  </div>

                  {/* Notes - Active */}
                  <div className="nav-icon active">
                    <div className="icon-circle active"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/691ab565ac1df4bfb09b3b22/img/vuesax-outline-stickynote-5.svg" alt="Notes" />
                  </div>

                  {/* My Class */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/my-class')}>
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/e-learning-3.svg" alt="My Class" />
                  </div>

                  {/* Dashboard */}
                  <div className="nav-icon" onClick={() => navigate('/teacher/dashboard')}>
                    <div className="icon-circle"></div>
                    <img className="icon-img" src="https://cdn.animaapp.com/projects/68ff6225a5f658a181a0e966/releases/6912cc795b0ae77d8ef37c82/img/vuesax-outline-home-2-8.svg" alt="Dashboard" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content-wrapper">
          {/* Left Panel - All Notes & To-Do List */}
          <div className="left-panel">
            {/* All Notes Section */}
            <div className="notes-section">
              <div className="section-header">
                <h2 className="section-title">All Notes</h2>
                <button className="add-button" onClick={createNewNote}>
                  <Plus size={20} />
                </button>
              </div>

              {/* Search Bar */}
              <div className="search-bar">
                <Search className="search-icon" size={16} />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>

              {/* Notes List */}
              <div className="notes-list">
                {filteredNotes.length === 0 ? (
                  <div className="empty-state">
                    <p>Notes belum ada</p>
                  </div>
                ) : (
                  filteredNotes.map(note => (
                    <div 
                      key={note.id} 
                      className={`note-item ${selectedNote?.id === note.id ? 'active' : ''}`}
                      onClick={() => selectNote(note)}
                    >
                      <div className="note-title">{note.title}</div>
                      <div className="note-date">{formatDate(note.updatedAt)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* To-Do List Section */}
            <div className="todo-section">
              <div className="section-header">
                <h2 className="section-title">To-Do List</h2>
                <button className="add-button" onClick={() => setShowTodoInput(true)}>
                  <Plus size={20} />
                </button>
              </div>

              {/* Todo Input */}
              {showTodoInput && (
                <div className="todo-input-wrapper">
                  <input
                    type="text"
                    placeholder="Tulis to-do..."
                    value={newTodoTask}
                    onChange={(e) => setNewTodoTask(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && createTodo()}
                    className="todo-input"
                    autoFocus
                  />
                  <div className="todo-actions">
                    <button onClick={createTodo} className="todo-save-btn">Simpan</button>
                    <button onClick={() => { setShowTodoInput(false); setNewTodoTask(''); }} className="todo-cancel-btn">Batal</button>
                  </div>
                </div>
              )}

              {/* Todo List */}
              <div className="todo-list">
                {todos.length === 0 ? (
                  <div className="empty-state">
                    <p>Belum ada list</p>
                  </div>
                ) : (
                  todos.map(todo => (
                    <div key={todo.id} className="todo-item">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo.id, todo.completed)}
                        className="todo-checkbox"
                      />
                      <span className={`todo-task ${todo.completed ? 'completed' : ''}`}>
                        {todo.task}
                      </span>
                      <button onClick={() => deleteTodo(todo.id)} className="todo-delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Panel - Editor */}
          <div className="right-panel">
            {!selectedNote ? (
              <div className="editor-empty">
                <div className="empty-icon">📝</div>
                <h3>Siap Menulis?</h3>
                <p>Pilih catatan mu atau buat yang baru!</p>
              </div>
            ) : (
              <div className="editor-container">
                {/* Editor Header */}
                <div className="editor-header">
                  <input
                    type="text"
                    value={selectedNote.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="editor-title-input"
                    placeholder="Judul..."
                  />
                  <div className="editor-date">
                    {formatDate(selectedNote.updatedAt)}
                  </div>
                  <button onClick={() => deleteNote(selectedNote.id)} className="delete-note-btn">
                    <Trash2 size={20} />
                  </button>
                </div>

                {/* Toolbar */}
                <div className="editor-toolbar">
                  <button onClick={() => applyFormat('bold')} className="toolbar-btn" title="Bold">
                    <Bold size={18} />
                  </button>
                  <button onClick={() => applyFormat('italic')} className="toolbar-btn" title="Italic">
                    <Italic size={18} />
                  </button>
                  <button onClick={() => applyFormat('underline')} className="toolbar-btn" title="Underline">
                    <Underline size={18} />
                  </button>
                  <div className="toolbar-divider"></div>
                  <button onClick={() => applyFormat('justifyLeft')} className="toolbar-btn" title="Align Left">
                    <AlignLeft size={18} />
                  </button>
                  <button onClick={() => applyFormat('justifyCenter')} className="toolbar-btn" title="Align Center">
                    <AlignCenter size={18} />
                  </button>
                  <button onClick={() => applyFormat('justifyRight')} className="toolbar-btn" title="Align Right">
                    <AlignRight size={18} />
                  </button>
                  <div className="toolbar-divider"></div>
                  <button onClick={() => applyFormat('insertUnorderedList')} className="toolbar-btn" title="Bullet List">
                    •
                  </button>
                  <button onClick={() => applyFormat('insertOrderedList')} className="toolbar-btn" title="Numbered List">
                    1.
                  </button>
                  {isSaving && (
                    <div className="saving-indicator">
                      <Save size={14} />
                      <span>Saving...</span>
                    </div>
                  )}
                </div>

                {/* Editor Content */}
                <div
                  ref={editorRef}
                  className="editor-content"
                  contentEditable
                  onInput={handleContentChange}
                  onKeyDown={handleKeyDown}
                  suppressContentEditableWarning
                >
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @import url("https://fonts.googleapis.com/css?family=Work+Sans:500,400,600|Inter:500|Pixelify+Sans:500,700,400|Roboto:400");

        * {
          box-sizing: border-box;
        }

        .screen {
          -webkit-font-smoothing: antialiased;
        }

        .teacher-notes {
          background-color: #4fb6e1;
          height: 900px;
          left: 0px;
          overflow: hidden;
          position: relative;
          top: 0px;
          width: 1440px;
          margin: 0 auto;
        }

        .vector-bg {
          background-color: transparent;
          bottom: 0px;
          height: 665px;
          left: calc(50.00% - 720px);
          position: absolute;
          width: 1440px;
        }

        /* LEFT SIDEBAR */
        .nav-bar-left {
          background-color: transparent;
          height: 749px;
          left: 120px;
          position: absolute;
          top: calc(50.00% - 374px);
          width: 168px;
          z-index: 10;
        }

        .nav-bar-container {
          align-items: center;
          background-color: rgba(245, 245, 245, 0.5);
          border-radius: 32px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          display: inline-flex;
          gap: 10px;
          left: 0px;
          padding: 40px;
          position: relative;
          top: calc(50.00% - 367px);
        }

        .nav-group {
          background-color: transparent;
          height: 653.6796875px;
          position: relative;
          width: 88.00078582763672px;
        }

        .logo-wrapper {
          aspect-ratio: 1.039216;
          background-color: transparent;
          height: 85px;
          left: calc(50.00% - 44px);
          position: absolute;
          top: 0px;
          width: 88px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logo-wrapper:hover {
          transform: translateY(-5px);
        }

        .puzzle-piece {
          background-color: transparent;
          position: absolute;
        }

        .puzzle-1 {
          height: 45.91%;
          left: 13.39%;
          top: 0px;
          width: 43.90%;
        }

        .puzzle-2 {
          height: 47.47%;
          left: 0px;
          top: 38.43%;
          width: 45.40%;
        }

        .puzzle-3 {
          height: 44.18%;
          left: 50.02%;
          top: 6.65%;
          width: 49.25%;
        }

        .puzzle-4 {
          height: 47.47%;
          left: 36.84%;
          top: 52.53%;
          width: 43.90%;
        }

        .nav-icons-group {
          background-color: transparent;
          height: 521px;
          left: calc(50.00% - 33px);
          position: absolute;
          top: 133px;
          width: 66px;
        }

        .nav-icon {
          background-color: transparent;
          cursor: pointer;
          height: 65px;
          width: 65px;
          position: absolute;
          transition: all 0.2s ease;
        }

        .nav-icon:hover {
          transform: translateY(-5px);
        }

        .nav-icon:hover .icon-circle {
          background: #439bbf;
        }

        .nav-icon:hover img {
          filter: brightness(0) invert(1);
        }

        .logout-icon {
          left: calc(50.00% - 33px);
          top: 456px;
        }

        .nav-icons-subgroup {
          background-color: transparent;
          height: 356px;
          left: 1px;
          position: absolute;
          top: 0px;
          width: 65px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(1) {
          left: 0px;
          top: 0px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(2) {
          left: 0px;
          top: 291px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(3) {
          left: 0px;
          top: 202px;
        }

        .nav-icons-subgroup .nav-icon:nth-child(4) {
          left: 0px;
          top: 113px;
        }

        .icon-circle {
          background-color: #fcfcfc;
          border-radius: 32.5px;
          height: 100%;
          left: 0px;
          position: absolute;
          top: 0px;
          width: 100%;
        }

        .icon-circle.active {
          background-color: #439bbf;
        }

        .nav-icon.active .icon-img {
          filter: brightness(0) invert(1);
        }

        .icon-img {
          background-color: transparent;
          height: 53.85%;
          left: 23.08%;
          position: absolute;
          top: 23.08%;
          width: 53.85%;
        }

        .nav-icons-subgroup .nav-icon:nth-child(3) .icon-img {
          filter: brightness(0);
        }

        .nav-icons-subgroup .nav-icon:nth-child(3):hover .icon-img {
          filter: brightness(0) invert(1);
        }

        /* MAIN CONTENT */
        .main-content-wrapper {
          position: absolute;
          left: 324px;
          top: 83px;
          width: 972px;
          height: 749px;
          display: flex;
          gap: 16px;
        }

        /* LEFT PANEL */
        .left-panel {
          width: 280px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .notes-section,
        .todo-section {
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 24px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 20px;
        }

        .notes-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .todo-section {
          height: 280px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .section-title {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 700;
          color: #439bbf;
          margin: 0;
        }

        .add-button {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: #439bbf;
          border: none;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .add-button:hover {
          background-color: #4fb6e1;
          transform: scale(1.1);
        }

        /* SEARCH BAR */
        .search-bar {
          position: relative;
          margin-bottom: 12px;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 8px 12px 8px 36px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          outline: none;
          transition: border 0.2s ease;
        }

        .search-input:focus {
          border-color: #439bbf;
        }

        /* NOTES LIST */
        .notes-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .notes-list::-webkit-scrollbar {
          width: 6px;
        }

        .notes-list::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        .notes-list::-webkit-scrollbar-thumb {
          background: #439bbf;
          border-radius: 10px;
        }

        .note-item {
          padding: 12px;
          background-color: white;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 2px solid transparent;
        }

        .note-item:hover {
          border-color: #4fb6e1;
          transform: translateX(4px);
        }

        .note-item.active {
          border-color: #439bbf;
          background-color: #e8f4f8;
        }

        .note-title {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin-bottom: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .note-date {
          font-family: 'Work Sans', Helvetica;
          font-size: 11px;
          color: #999;
        }

        /* TODO LIST */
        .todo-input-wrapper {
          margin-bottom: 12px;
        }

        .todo-input {
          width: 100%;
          padding: 8px 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          outline: none;
          transition: border 0.2s ease;
          margin-bottom: 8px;
        }

        .todo-input:focus {
          border-color: #439bbf;
        }

        .todo-actions {
          display: flex;
          gap: 8px;
        }

        .todo-save-btn,
        .todo-cancel-btn {
          flex: 1;
          padding: 6px 12px;
          border: none;
          border-radius: 6px;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .todo-save-btn {
          background-color: #439bbf;
          color: white;
        }

        .todo-save-btn:hover {
          background-color: #4fb6e1;
        }

        .todo-cancel-btn {
          background-color: #f0f0f0;
          color: #666;
        }

        .todo-cancel-btn:hover {
          background-color: #e0e0e0;
        }

        .todo-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .todo-list::-webkit-scrollbar {
          width: 6px;
        }

        .todo-list::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        .todo-list::-webkit-scrollbar-thumb {
          background: #439bbf;
          border-radius: 10px;
        }

        .todo-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px;
          background-color: white;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .todo-item:hover {
          background-color: #f9f9f9;
        }

        .todo-checkbox {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #439bbf;
        }

        .todo-task {
          flex: 1;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
          color: #333;
        }

        .todo-task.completed {
          text-decoration: line-through;
          color: #999;
        }

        .todo-delete {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: none;
          background-color: #f5f5f5;
          color: #f44336;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .todo-delete:hover {
          background-color: #f44336;
          color: white;
        }

        .empty-state {
          text-align: center;
          padding: 20px;
          color: #999;
          font-family: 'Work Sans', Helvetica;
          font-size: 13px;
        }

        /* RIGHT PANEL */
        .right-panel {
          flex: 1;
          background-color: rgba(245, 245, 245, 0.8);
          border-radius: 24px;
          box-shadow: 7px 7px 7px rgba(0, 0, 0, 0.2);
          padding: 24px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .editor-empty {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .empty-icon {
          font-size: 64px;
          margin-bottom: 16px;
        }

        .editor-empty h3 {
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 24px;
          color: #439bbf;
          margin: 0 0 8px 0;
        }

        .editor-empty p {
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          color: #999;
          margin: 0;
        }

        .editor-container {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .editor-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 2px solid #e0e0e0;
        }

        .editor-title-input {
          flex: 1;
          padding: 8px 12px;
          border: 2px solid transparent;
          border-radius: 8px;
          font-family: 'Pixelify Sans', Helvetica;
          font-size: 20px;
          font-weight: 600;
          color: #333;
          outline: none;
          transition: border 0.2s ease;
        }

        .editor-title-input:focus {
          border-color: #439bbf;
          background-color: white;
        }

        .editor-date {
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
          color: #999;
          white-space: nowrap;
        }

        .delete-note-btn {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: none;
          background-color: #f5f5f5;
          color: #f44336;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .delete-note-btn:hover {
          background-color: #f44336;
          color: white;
        }

        .editor-toolbar {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          padding: 8px;
          background-color: white;
          border-radius: 8px;
        }

        .toolbar-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 6px;
          background-color: transparent;
          color: #666;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          font-size: 16px;
        }

        .toolbar-btn:hover {
          background-color: #f0f0f0;
        }

        .toolbar-btn:active {
          background-color: #439bbf;
          color: white;
        }

        .toolbar-divider {
          width: 1px;
          height: 24px;
          background-color: #e0e0e0;
        }

        .saving-indicator {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-left: auto;
          padding: 4px 8px;
          border-radius: 6px;
          background-color: #e8f4f8;
          color: #439bbf;
          font-family: 'Work Sans', Helvetica;
          font-size: 12px;
        }

        .editor-content {
          flex: 1;
          padding: 16px;
          background-color: white;
          border-radius: 8px;
          overflow-y: auto;
          font-family: 'Work Sans', Helvetica;
          font-size: 14px;
          line-height: 1.6;
          color: #333;
          outline: none;
        }

        .editor-content::-webkit-scrollbar {
          width: 8px;
        }

        .editor-content::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        .editor-content::-webkit-scrollbar-thumb {
          background: #439bbf;
          border-radius: 10px;
        }

        .editor-content:empty:before {
          content: "Mulai menulis di sini...";
          color: #999;
        }

        /* List styling for editor content */
        .editor-content ul {
          list-style-type: disc;
          padding-left: 20px;
          margin: 8px 0;
        }

        .editor-content ol {
          list-style-type: decimal;
          padding-left: 20px;
          margin: 8px 0;
        }

        .editor-content li {
          margin: 4px 0;
          line-height: 1.6;
        }

        .editor-content li:first-child {
          margin-top: 0;
        }

        .editor-content li:last-child {
          margin-bottom: 0;
        }
      `}</style>
    </>
  );
}
