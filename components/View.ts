import { Component } from 'react';

// ฐานของทุกหน้าจอ: view() คืนค่าที่ใช้วาด render() วาดอย่างเดียว
export default class View extends Component<any, any> {
  [key: string]: any;
}
