/**
 * Verification file to ensure all UI components can be imported correctly
 * This file is not used in the application, only for verification purposes
 */

import { Button } from './button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './card';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dialog';
import { Progress } from './progress';
import { Skeleton } from './skeleton';
import { Toast, ToastProvider, ToastViewport, ToastTitle, ToastDescription } from './toast';
import { Toaster } from './toaster';

// Export to verify imports work
export const UIComponents = {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Progress,
  Skeleton,
  Toast,
  ToastProvider,
  ToastViewport,
  ToastTitle,
  ToastDescription,
  Toaster,
};

console.log('✅ All UI components imported successfully');
