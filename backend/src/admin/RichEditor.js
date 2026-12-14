'use client'
import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Code2, Eraser, Heading2, Heading3, ImageIcon, Italic, Link2, List, ListOrdered, Minus, Quote,
  Redo2, Strikethrough, Underline as UnderlineIcon, Undo2, Unlink,
} from 'lucide-react'
import MediaPicker from './MediaPicker'

// WYSIWYG editor. Stores clean HTML (sanitised again on the server when saved).
export default function RichEditor({ value, onChange, placeholder = 'Start writing…', minHeight = 260 }) {
  const [picker, setPicker] = useState(false)
  const [source, setSource] = useState(false)
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  })

  // Keep the editor in sync if the value is replaced from outside (e.g. HTML source mode).
  useEffect(() => {
    if (editor && !source && value !== undefined && value !== (editor.isEmpty ? '' : editor.getHTML())) editor.commands.setContent(value || '', false)
  }, [value, source, editor])

  if (!editor) return <div className="rte"><div className="rte-body" style={{ minHeight }} /></div>

  const B = ({ on, active, label, children, disabled }) => (
    <button type="button" className={`rte-btn ${active ? 'on' : ''}`} onClick={on} title={label} aria-label={label} aria-pressed={!!active} disabled={disabled}>{children}</button>
  )
  const setLink = () => {
    const prev = editor.getAttributes('link').href || ''
    const url = window.prompt('Link address (https://…, /page, mailto:…, tel:…)', prev)
    if (url === null) return
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }
  const c = () => editor.chain().focus()

  return (
    <div className="rte">
      <div className="rte-bar">
        <B on={() => c().undo().run()} label="Undo" disabled={!editor.can().undo()}><Undo2 size={16} /></B>
        <B on={() => c().redo().run()} label="Redo" disabled={!editor.can().redo()}><Redo2 size={16} /></B>
        <i />
        <B on={() => c().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} label="Heading"><Heading2 size={16} /></B>
        <B on={() => c().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} label="Sub-heading"><Heading3 size={16} /></B>
        <i />
        <B on={() => c().toggleBold().run()} active={editor.isActive('bold')} label="Bold"><Bold size={16} /></B>
        <B on={() => c().toggleItalic().run()} active={editor.isActive('italic')} label="Italic"><Italic size={16} /></B>
        <B on={() => c().toggleUnderline().run()} active={editor.isActive('underline')} label="Underline"><UnderlineIcon size={16} /></B>
        <B on={() => c().toggleStrike().run()} active={editor.isActive('strike')} label="Strikethrough"><Strikethrough size={16} /></B>
        <i />
        <B on={() => c().toggleBulletList().run()} active={editor.isActive('bulletList')} label="Bulleted list"><List size={16} /></B>
        <B on={() => c().toggleOrderedList().run()} active={editor.isActive('orderedList')} label="Numbered list"><ListOrdered size={16} /></B>
        <B on={() => c().toggleBlockquote().run()} active={editor.isActive('blockquote')} label="Quote"><Quote size={16} /></B>
        <B on={() => c().setHorizontalRule().run()} label="Divider line"><Minus size={16} /></B>
        <i />
        <B on={() => c().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} label="Align left"><AlignLeft size={16} /></B>
        <B on={() => c().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} label="Align centre"><AlignCenter size={16} /></B>
        <B on={() => c().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} label="Align right"><AlignRight size={16} /></B>
        <i />
        <B on={setLink} active={editor.isActive('link')} label="Add or edit link"><Link2 size={16} /></B>
        <B on={() => c().extendMarkRange('link').unsetLink().run()} label="Remove link" disabled={!editor.isActive('link')}><Unlink size={16} /></B>
        <B on={() => setPicker(true)} label="Insert image"><ImageIcon size={16} /></B>
        <B on={() => c().unsetAllMarks().clearNodes().run()} label="Clear formatting"><Eraser size={16} /></B>
        <span className="grow" />
        <B on={() => setSource(!source)} active={source} label="Edit HTML source"><Code2 size={16} /></B>
      </div>
      {source ? (
        <textarea className="rte-source" style={{ minHeight }} value={value || ''} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
      ) : (
        <EditorContent editor={editor} className="rte-body" style={{ minHeight }} />
      )}
      <MediaPicker open={picker} onClose={() => setPicker(false)} onSelect={(url) => c().setImage({ src: url, alt: '' }).run()} />
    </div>
  )
}
