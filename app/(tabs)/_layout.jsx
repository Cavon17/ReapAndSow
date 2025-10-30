// importing uid commands
import 'react-native-get-random-values';

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';

export default function TabLayout() {

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTransparent: false,
        headerStyle: {
          backgroundColor: 'rgb(95, 56, 29)',
        },
        headerTitleStyle: {
          color: '#eee7d0',
          fontFamily: 'Courier',
          fontSize: 40,
          marginTop: -40
        },
        tabBarButton: HapticTab,
        tabBarActiveTintColor: '#69884d', 
        tabBarInactiveTintColor: '#eee7d0',
        tabBarLabelStyle: {
          marginTop: 5,       // Move text down
        },
        tabBarIconStyle: {
          marginTop: 10,       // Move icon down
        },
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'relative',
            backgroundColor:'rgb(95, 56, 29)',
          },
          default: {
            backgroundColor: 'rgb(95, 56, 29)',
          },
        }),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color}
          />,
        }}
      />
      <Tabs.Screen
        name="usersettings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="gear" color={color} />,
        }}

      />
      <Tabs.Screen
        name="announcements"
        options={{
          title: 'Announcements',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="megaphone.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="account" color={color} />,
        }}
      />
      <Tabs.Screen
        name="garden"
        options={{
          href: null, // prevents it from showing up in the tab bar
        }}
      />
      <Tabs.Screen
        name="bountyboard"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="phototaking"
        options={{
          href: null, 
        }}
      />
      <Tabs.Screen
        name="identification"
        options={{
          href: null, 
        }}
      />
      <Tabs.Screen
        name="plantpage"
        options={{
          title: "Plant Page",
          href: null,
        }}
      />
      <Tabs.Screen
        name="locatedplants"
        options={{
          title: "Located Plants",
          href: null,
        }}
      />
    </Tabs>
  );
}
