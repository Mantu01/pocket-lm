import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { ArrowLeftIcon, Calendar, MessageCircle, PlayIcon, UserCircleIcon } from 'lucide-react'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout } = useApp()
  const [profile, setProfile] = useState({
    name: user.name || 'User',
    email: user.email || 'user@example.com',
    memberSince: new Date().toLocaleDateString(),
    plan: 'Free'
  })

  useEffect(() => {
    const initialProfile = {
      name: user.name || 'User',
      email: user.email || 'user@example.com',
      memberSince: new Date().toLocaleDateString(),
      plan: 'Free'
    }
    
    chrome.storage.local.get(['profile'], (result) => {
      if (result.profile && typeof result.profile === 'object') {
        const storedProfile = result.profile as {
          name: string
          email: string
          memberSince: string
          plan: string
        }
        setProfile(storedProfile)
      } else {
        setProfile(initialProfile)
        chrome.storage.local.set({ profile: initialProfile })
      }
    })
  }, [user])

  const [editingField, setEditingField] = useState<string | null>(null)
  const [editValue, setEditValue] = useState<string>('')

  const updateProfile = (field: string, value: string) => {
    const newProfile = { ...profile, [field]: value }
    setProfile(newProfile)
    chrome.storage.local.set({ profile: newProfile })
  }

  const startEditing = (fieldId: string, currentValue: string) => {
    setEditingField(fieldId)
    setEditValue(currentValue)
  }

  const saveEdit = (fieldId: string) => {
    updateProfile(fieldId, editValue)
    setEditingField(null)
    setEditValue('')
  }

  const profileFields = [
    {
      id: 'name',
      label: 'Name',
      value: profile.name,
      icon: UserCircleIcon,
      editable: true
    },
    {
      id: 'email',
      label: 'Email',
      value: profile.email,
      icon: MessageCircle,
      editable: true
    },
    {
      id: 'memberSince',
      label: 'Member Since',
      value: profile.memberSince,
      icon: Calendar,
      editable: false
    },
    {
      id: 'plan',
      label: 'Plan',
      value: profile.plan,
      icon: PlayIcon,
      editable: false
    }
  ]

  return (
    <div className="p-6">
      <div className="mb-8">
        <button
          onClick={() => navigate('/chat')}
          className="mb-4 flex items-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Profile
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Manage your account information
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-green-500 rounded-full border-4 border-white dark:border-slate-800"></div>
        </div>
      </div>

      <div className="space-y-4">
        {profileFields.map((field) => {
          const Icon = field.icon
          const isEditing = editingField === field.id

          return (
            <div
              key={field.id}
              className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {field.label}
                  </label>
                  {isEditing && field.editable ? (
                    <input
                      type={field.id === 'email' ? 'email' : 'text'}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(field.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          saveEdit(field.id)
                        } else if (e.key === 'Escape') {
                          setEditingField(null)
                          setEditValue('')
                        }
                      }}
                      className="w-full bg-transparent border border-blue-500 rounded px-2 py-1 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-900 dark:text-white font-medium">
                        {field.value}
                      </span>
                      {field.editable && (
                        <button
                          onClick={() => startEditing(field.id, field.value)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 space-y-4">
        <div className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
            Upgrade to Pro
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Get access to premium features and advanced customization options.
          </p>
          <button className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg">
            Upgrade Now
          </button>
        </div>
        <button
          onClick={() => {
            logout()
            navigate('/login')
          }}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

