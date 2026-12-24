// só o que o site usa do react-dom, para não juntar mais um pacote
declare module 'react-dom' {
  export function createPortal(children: import('react').ReactNode, container: Element): import('react').ReactPortal;
}
