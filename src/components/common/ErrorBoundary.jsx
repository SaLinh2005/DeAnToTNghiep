// Bắt lỗi khi hiển thị trang (GĐ6): 1 trang bị lỗi thì chỉ phần nội dung hiện ErrorState,
// menu và header vẫn dùng được, không bị trắng cả ứng dụng.
// React chỉ hỗ trợ bắt lỗi hiển thị bằng class component nên file này dùng class.
// Cách dùng (AppLayout): <ErrorBoundary key={đường dẫn}>...</ErrorBoundary> – đổi trang thì tự hết lỗi.
import { Component } from 'react'
import ErrorState from './ErrorState'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Lỗi hiển thị trang:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="Đã có lỗi xảy ra"
          message="Trang gặp lỗi khi hiển thị. Bấm Thử lại hoặc chọn trang khác trên menu."
          onRetry={() => this.setState({ hasError: false })}
        />
      )
    }
    return this.props.children
  }
}
