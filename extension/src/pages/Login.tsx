import { useNavigate } from 'react-router-dom'
import { Key, User, LogIn } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Alert, AlertDescription } from '../components/ui/alert'

export default function Login() {
  const navigate = useNavigate()
  const { loginAsGuest, loginWithGoogle } = useApp()

  const handleGuestLogin = () => {
    loginAsGuest()
    navigate('/chat')
  }

  const handleGoogleLogin = () => {
    loginWithGoogle()
    navigate('/chat')
  }

  return (
    <div className="flex items-center justify-center h-full w-full p-4 bg-white">
      <Card className="w-full max-w-[4000px] border-slate-200">
        <CardHeader className="space-y-5 pb-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="space-y-1 text-center">
            <CardTitle className="text-lg font-semibold text-slate-900">
              Welcome
            </CardTitle>
            <CardDescription className="text-sm text-slate-600">
              Choose your login method
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Alert className="bg-amber-50 border-amber-200">
            <Key className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-xs text-amber-800">
              Guest mode requires an API key to function
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <Button
              onClick={handleGoogleLogin}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white h-9 text-sm"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Continue with Google
            </Button>

            <Button
              onClick={handleGuestLogin}
              variant="outline"
              className="w-full border-slate-300 hover:bg-slate-50 hover:text-slate-900 text-slate-700 h-9 text-sm"
            >
              <User className="w-4 h-4 mr-2" />
              Continue as Guest
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}