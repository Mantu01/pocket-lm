import { ReactNode } from "react"
import { AppProvider } from "./AppContext"
import { ChatProvider } from "./chatContext"

function Provider({children}:{children:ReactNode}) {
  return (
    <AppProvider>
      <ChatProvider>
        {children}
      </ChatProvider>
    </AppProvider>
  )
}

export default Provider